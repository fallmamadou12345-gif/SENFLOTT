
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Transaction, Vehicle, TransactionType, MaintenanceTask, FixedCharge, DailyLog } from './types';
import { INITIAL_VEHICLES, CURRENCY, DAILY_TARGET } from './constants';
import Dashboard from './components/Dashboard';
import GlobalOverview from './components/GlobalOverview';
import TransactionList from './components/TransactionList';
import MaintenanceTracker from './components/MaintenanceTracker';
import FixedChargesTracker from './components/FixedChargesTracker';
import DailyLogTracker from './components/DailyLogTracker';
import { getFleetInsights } from './services/geminiService';

const App: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('senfleet_data');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        return data.map((v: any) => ({
          ...v,
          dailyTarget: v.dailyTarget || DAILY_TARGET,
          dailyLogs: v.dailyLogs || {}
        }));
      } catch (e) {
        return INITIAL_VEHICLES;
      }
    }
    return INITIAL_VEHICLES;
  });
  
  const [viewMode, setViewMode] = useState<'GLOBAL' | 'VEHICLE'>('GLOBAL');
  const [activeVehicleId, setActiveVehicleId] = useState<string>("");
  const [selectedPeriod, setSelectedPeriod] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }); 
  const [isAddingTransaction, setIsAddingTransaction] = useState(false);
  const [isAddingVehicle, setIsAddingVehicle] = useState(false);
  const [insights, setInsights] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    localStorage.setItem('senfleet_data', JSON.stringify(vehicles));
  }, [vehicles]);

  const activeVehicle = useMemo(() => 
    vehicles.find(v => v.id === activeVehicleId) || null, 
  [vehicles, activeVehicleId]);

  const filteredTransactions = useMemo(() => {
    if (!activeVehicle) return [];
    if (selectedPeriod === "ALL") return activeVehicle.transactions;
    return activeVehicle.transactions.filter(t => {
      const date = new Date(t.date);
      const period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      return period === selectedPeriod;
    });
  }, [activeVehicle, selectedPeriod]);

  const handleUpdateDay = (date: string, log: DailyLog) => {
    setVehicles(prev => prev.map(v => {
      if (v.id === activeVehicleId) {
        const updatedLogs = { ...(v.dailyLogs || {}), [date]: log };
        let updatedTransactions = [...v.transactions];
        const transIndex = updatedTransactions.findIndex(t => t.date === date && t.designation.includes('VERSEM. BROUILLARD'));
        
        if (log.amountPaid > 0) {
          const transaction: Transaction = {
            id: transIndex >= 0 ? updatedTransactions[transIndex].id : crypto.randomUUID(),
            date,
            designation: `VERSEM. BROUILLARD - ${v.driverName}`,
            amount: log.amountPaid,
            type: 'VERSEMENT'
          };
          if (transIndex >= 0) updatedTransactions[transIndex] = transaction;
          else updatedTransactions.push(transaction);
        } else if (transIndex >= 0) {
          updatedTransactions.splice(transIndex, 1);
        }
        return { ...v, dailyLogs: updatedLogs, transactions: updatedTransactions };
      }
      return v;
    }));
  };

  const handleUpdateMaintenance = (type: MaintenanceTask['type'], task: MaintenanceTask, index?: number) => {
    setVehicles(prev => prev.map(v => {
      if (v.id === activeVehicleId) {
        const m = { ...v.maintenance };
        if (type === 'INSURANCE') m.insurance = task;
        else if (type === 'TECH_VISIT') m.techVisit = task;
        else if (type === 'OIL_CHANGE') m.oilChange = task;
        else if (type === 'OTHER') {
          const others = [...(m.others || [])];
          if (index !== undefined) others[index] = task;
          else others.push(task);
          m.others = others;
        }
        return { ...v, maintenance: m };
      }
      return v;
    }));
  };

  const switchToVehicle = (id: string) => {
    setActiveVehicleId(id);
    setViewMode('VEHICLE');
  };

  const availablePeriods = useMemo(() => {
    if (!activeVehicle) return [];
    const months = new Set<string>();
    activeVehicle.transactions.forEach(t => {
      const date = new Date(t.date);
      const period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months.add(period);
    });
    const now = new Date();
    months.add(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
    return Array.from(months).sort().reverse();
  }, [activeVehicle]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 h-16 flex items-center">
        <div className="max-w-7xl mx-auto px-4 w-full flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => setViewMode('GLOBAL')}>
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-100">SF</div>
             <h1 className="text-xl font-black text-slate-800 tracking-tight">SenFleet</h1>
          </div>
          <button onClick={() => setIsAddingVehicle(true)} className="px-5 py-2.5 bg-indigo-600 text-white text-[10px] font-black rounded-xl uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">Nouveau Taxi</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {viewMode === 'GLOBAL' ? (
          <GlobalOverview vehicles={vehicles} onSelectVehicle={switchToVehicle} />
        ) : activeVehicle ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center text-2xl font-black shadow-inner">🚖</div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">{activeVehicle.plateNumber}</h2>
                  <div className="flex gap-2 mt-2">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black rounded-full uppercase">Tag: {activeVehicle.dailyTarget.toLocaleString()} {CURRENCY}</span>
                    <span className="px-3 py-1 bg-slate-50 text-slate-500 text-[10px] font-black rounded-full uppercase">{activeVehicle.driverName}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                 <button onClick={() => setViewMode('GLOBAL')} className="p-3.5 bg-slate-100 text-slate-500 rounded-2xl hover:bg-slate-200 transition-all">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
                 </button>
                 <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)} className="bg-slate-100 border-none rounded-2xl px-6 py-3.5 text-sm font-black text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500 appearance-none">
                    <option value="ALL">Tout l'historique</option>
                    {availablePeriods.map(p => <option key={p} value={p}>{p}</option>)}
                 </select>
              </div>
            </div>

            <DailyLogTracker vehicle={activeVehicle} selectedPeriod={selectedPeriod} onUpdateDay={handleUpdateDay} />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
               <div className="lg:col-span-2">
                  <Dashboard vehicle={{...activeVehicle, transactions: filteredTransactions}} />
               </div>
               <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
                  <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-6">Résumé de Caisse</h4>
                  <div className="space-y-4">
                    <div className="p-4 bg-emerald-50 rounded-2xl flex justify-between items-center">
                      <span className="text-[10px] font-black text-emerald-600 uppercase">Versements</span>
                      <span className="font-black text-emerald-700">{filteredTransactions.filter(t => t.type === 'VERSEMENT').reduce((s,t) => s+t.amount, 0).toLocaleString()}</span>
                    </div>
                    <div className="p-4 bg-rose-50 rounded-2xl flex justify-between items-center">
                      <span className="text-[10px] font-black text-rose-600 uppercase">Dépenses</span>
                      <span className="font-black text-rose-700">{filteredTransactions.filter(t => t.type === 'DEPENSE').reduce((s,t) => s+t.amount, 0).toLocaleString()}</span>
                    </div>
                  </div>
               </div>
            </div>

            <MaintenanceTracker vehicle={activeVehicle} onUpdate={handleUpdateMaintenance} />
            
            <div className="pt-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Historique des Flux de Caisse</h3>
                <button onClick={() => setIsAddingTransaction(true)} className="px-5 py-2.5 bg-slate-900 text-white text-[10px] font-black rounded-xl uppercase tracking-widest flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
                  Dépense Manuel
                </button>
              </div>
              <TransactionList transactions={filteredTransactions} onDelete={(id) => {
                 setVehicles(prev => prev.map(v => v.id === activeVehicleId ? { ...v, transactions: v.transactions.filter(t => t.id !== id) } : v));
              }} />
            </div>
          </div>
        ) : null}
      </main>

      {isAddingVehicle && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-white p-10 rounded-[2.5rem] max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
              <h3 className="text-2xl font-black text-slate-900 mb-8 uppercase tracking-tight text-center">Nouveau Taxi</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const nv: Vehicle = {
                  id: crypto.randomUUID(),
                  plateNumber: (fd.get('plate') as string).toUpperCase(),
                  driverName: fd.get('driver') as string,
                  ownerName: 'Propriétaire',
                  model: 'Taxi Classic',
                  firstCirculationDate: new Date().toISOString().split('T')[0],
                  dailyTarget: parseInt(fd.get('tag') as string),
                  transactions: [],
                  maintenance: {},
                  fixedCharges: [],
                  dailyLogs: {}
                };
                setVehicles(prev => [...prev, nv]);
                setIsAddingVehicle(false);
              }} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-2">Numéro de Plaque</label>
                  <input name="plate" placeholder="AA-000-XX" required className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black text-slate-700 focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-2">Nom du Chauffeur</label>
                  <input name="driver" placeholder="Prénom Nom" required className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black text-slate-700 focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-slate-400 uppercase ml-2">Tag Journalier (CFA)</label>
                  <input name="tag" type="number" placeholder="15000" required className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black text-slate-700 focus:ring-2 focus:ring-indigo-500" />
                </div>
                <button className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl uppercase tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all mt-4">Enregistrer</button>
                <button type="button" onClick={() => setIsAddingVehicle(false)} className="w-full py-2 text-[10px] font-black text-slate-400 uppercase">Annuler</button>
              </form>
           </div>
        </div>
      )}

      {isAddingTransaction && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
           <div className="bg-white p-10 rounded-[2.5rem] max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
              <h3 className="text-2xl font-black text-slate-900 mb-8 uppercase tracking-tight text-center">Enregistrer Dépense</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const trans: Transaction = {
                  id: crypto.randomUUID(),
                  date: fd.get('date') as string,
                  designation: fd.get('desc') as string,
                  amount: parseInt(fd.get('amount') as string),
                  type: 'DEPENSE'
                };
                setVehicles(prev => prev.map(v => v.id === activeVehicleId ? {...v, transactions: [...v.transactions, trans]} : v));
                setIsAddingTransaction(false);
              }} className="space-y-4">
                <input name="desc" placeholder="Nature de la dépense (ex: Panne, Huile...)" required className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black" />
                <input name="amount" type="number" placeholder="Montant CFA" required className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black" />
                <input name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} required className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black" />
                <button className="w-full py-5 bg-rose-600 text-white font-black rounded-2xl uppercase tracking-widest shadow-xl shadow-rose-100 hover:bg-rose-700 transition-all">Enregistrer Dépense</button>
                <button type="button" onClick={() => setIsAddingTransaction(false)} className="w-full py-2 text-[10px] font-black text-slate-400 uppercase">Fermer</button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
