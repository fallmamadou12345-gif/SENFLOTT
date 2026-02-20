
import React from 'react';
import { Vehicle, MaintenanceTask, DailyLog } from '../types';
import { CURRENCY, DAILY_TARGET } from '../constants';

interface GlobalOverviewProps {
  vehicles: Vehicle[];
  onSelectVehicle: (id: string) => void;
}

const GlobalOverview: React.FC<GlobalOverviewProps> = ({ vehicles, onSelectVehicle }) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const globalStats = vehicles.reduce((acc, v) => {
    const vVersements = (v.transactions || []).filter(t => t.type === 'VERSEMENT').reduce((sum, t) => sum + t.amount, 0);
    const vDepenses = (v.transactions || []).filter(t => t.type === 'DEPENSE').reduce((sum, t) => sum + t.amount, 0);
    return {
      versements: acc.versements + vVersements,
      depenses: acc.depenses + vDepenses,
      solde: acc.solde + (vVersements - vDepenses)
    };
  }, { versements: 0, depenses: 0, solde: 0 });

  const getAlerts = () => {
    const today = new Date();
    const criticalAlerts: { vehicle: Vehicle; task: MaintenanceTask; label: string; daysLeft: number }[] = [];

    vehicles.forEach(v => {
      const maintenanceTasks = Object.values(v.maintenance || {}) as (MaintenanceTask | undefined)[];
      maintenanceTasks.forEach(task => {
        if (!task || !task.expiryDate) return;
        const expiry = new Date(task.expiryDate);
        const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 30) {
          criticalAlerts.push({
            vehicle: v,
            task,
            label: task.type === 'INSURANCE' ? 'Assurance' : task.type === 'TECH_VISIT' ? 'Visite Tech.' : 'Vidange',
            daysLeft: diffDays
          });
        }
      });
    });

    return criticalAlerts.sort((a, b) => a.daysLeft - b.daysLeft);
  };

  const alerts = getAlerts();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Statistiques Globales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 overflow-hidden relative group">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full group-hover:scale-110 transition-transform duration-500"></div>
          <div className="relative z-10">
            <p className="text-indigo-100 text-xs font-black uppercase tracking-widest mb-2">Revenu Total Parc</p>
            <h3 className="text-4xl font-black">{globalStats.versements.toLocaleString()} <span className="text-xl font-normal opacity-70">{CURRENCY}</span></h3>
          </div>
        </div>
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm group">
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Dépenses Générales</p>
          <h3 className="text-3xl font-black text-rose-500">{globalStats.depenses.toLocaleString()} <span className="text-lg font-normal text-slate-300">{CURRENCY}</span></h3>
        </div>
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm group">
          <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-2">Profit Net Estimé</p>
          <h3 className="text-3xl font-black text-emerald-600">{globalStats.solde.toLocaleString()} <span className="text-lg font-normal text-slate-300">{CURRENCY}</span></h3>
        </div>
      </div>

      {/* Alertes de Maintenance */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-3xl border border-rose-100 overflow-hidden shadow-sm">
          <div className="bg-rose-50 px-6 py-4 flex items-center justify-between border-b border-rose-100">
            <div className="flex items-center gap-2">
              <span className="text-rose-600 animate-pulse text-xl">🚨</span>
              <h4 className="text-xs font-black text-rose-700 uppercase tracking-widest">Échéances Prioritaires ({alerts.length})</h4>
            </div>
          </div>
          <div className="divide-y divide-rose-50">
            {alerts.slice(0, 5).map((alert, idx) => (
              <div key={idx} onClick={() => onSelectVehicle(alert.vehicle.id)} className="px-6 py-4 flex items-center justify-between hover:bg-rose-50/30 cursor-pointer transition-colors group">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 bg-white rounded-xl border flex items-center justify-center text-[10px] font-black shadow-sm group-hover:scale-110 transition-transform ${alert.daysLeft < 0 ? 'border-rose-200 text-rose-600' : 'border-amber-200 text-amber-600'}`}>
                    {alert.daysLeft < 0 ? 'EXP' : `${alert.daysLeft}j`}
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-900 uppercase">{alert.vehicle.plateNumber}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{alert.label} • {alert.vehicle.driverName}</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${alert.daysLeft < 0 ? 'bg-rose-600 text-white shadow-lg shadow-rose-100' : alert.daysLeft < 15 ? 'bg-orange-500 text-white shadow-lg shadow-orange-100' : 'bg-amber-100 text-amber-700'}`}>
                  {alert.daysLeft < 0 ? 'Expiré' : `Échéance: ${alert.task.expiryDate}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grille des Véhicules */}
      <div>
        <div className="flex items-center justify-between mb-8">
          <h4 className="text-xl font-black text-slate-800 flex items-center gap-3 uppercase tracking-tight">
            <div className="w-2 h-8 bg-indigo-600 rounded-full"></div>
            État de la Flotte
          </h4>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{vehicles.length} Véhicules actifs</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map(v => {
            const vVersements = (v.transactions || []).filter(t => t.type === 'VERSEMENT').reduce((sum, t) => sum + t.amount, 0);
            const vDepenses = (v.transactions || []).filter(t => t.type === 'DEPENSE').reduce((sum, t) => sum + t.amount, 0);
            const vSolde = vVersements - vDepenses;
            const todayStatus = v.dailyLogs?.[todayStr]?.status || 'UNPAID';
            const tag = v.dailyTarget || DAILY_TARGET;
            
            return (
              <div 
                key={v.id} 
                onClick={() => onSelectVehicle(v.id)}
                className="group bg-white rounded-[2rem] border border-slate-100 p-6 hover:shadow-2xl hover:shadow-indigo-100/50 hover:-translate-y-1 transition-all cursor-pointer relative overflow-hidden"
              >
                {/* Badge Status Journalier */}
                <div className="absolute top-0 right-0">
                   {todayStatus === 'PAID' && <div className="px-4 py-2 bg-emerald-500 text-white text-[9px] font-black uppercase rounded-bl-2xl shadow-sm">Auj: Réglé</div>}
                   {todayStatus === 'BREAKDOWN' && <div className="px-4 py-2 bg-orange-500 text-white text-[9px] font-black uppercase rounded-bl-2xl shadow-sm">Auj: Panne</div>}
                   {todayStatus === 'UNPAID' && <div className="px-4 py-2 bg-rose-600 text-white text-[9px] font-black uppercase rounded-bl-2xl animate-pulse shadow-sm">Auj: Impayé</div>}
                </div>

                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[8px] font-black rounded uppercase tracking-tighter">TAG: {tag.toLocaleString()} CFA</span>
                  </div>
                  <h5 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{v.plateNumber}</h5>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{v.driverName}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-auto">
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Recettes</p>
                    <p className="text-sm font-black text-emerald-600">{vVersements.toLocaleString()} <span className="text-[8px] font-normal">CFA</span></p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Solde</p>
                    <p className={`text-sm font-black ${vSolde >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>{vSolde.toLocaleString()} <span className="text-[8px] font-normal">CFA</span></p>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                   <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:rotate-45 transition-all duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GlobalOverview;
