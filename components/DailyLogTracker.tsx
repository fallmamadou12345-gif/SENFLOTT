
import React, { useState } from 'react';
import { Vehicle, DayStatus, DailyLog } from '../types';
import { CURRENCY } from '../constants';

interface DailyLogTrackerProps {
  vehicle: Vehicle;
  selectedPeriod: string;
  onUpdateDay: (date: string, log: DailyLog) => void;
}

const DailyLogTracker: React.FC<DailyLogTrackerProps> = ({ vehicle, selectedPeriod, onUpdateDay }) => {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState<{ date: string, current: number, target: number } | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  if (selectedPeriod === 'ALL') return null;

  const [year, month] = selectedPeriod.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return {
      date: dateStr,
      dayNumber: day,
      log: vehicle.dailyLogs?.[dateStr] || { date: dateStr, status: 'UNPAID', targetAmount: 0, amountPaid: 0 } as DailyLog
    };
  });

  const handleStatusChange = (date: string, status: DayStatus) => {
    let target = 0;
    if (status === 'FULL_WORK') target = vehicle.dailyTarget;
    if (status === 'HALF_WORK') target = Math.floor(vehicle.dailyTarget / 2);
    
    const currentLog = vehicle.dailyLogs?.[date] || { date, status: 'UNPAID', targetAmount: 0, amountPaid: 0 };
    onUpdateDay(date, {
      ...currentLog,
      status,
      targetAmount: target
    });
    setSelectedDay(null);
  };

  const handlePaymentSubmit = (mode: 'REPLACE' | 'ADD' = 'REPLACE') => {
    if (showPaymentModal && paymentAmount !== '') {
      const date = showPaymentModal.date;
      const currentLog = vehicle.dailyLogs?.[date] || { date, status: 'UNPAID', targetAmount: 0, amountPaid: 0 };
      
      const newAmount = mode === 'REPLACE' 
        ? parseInt(paymentAmount) 
        : (currentLog.amountPaid || 0) + parseInt(paymentAmount);

      onUpdateDay(date, {
        ...currentLog,
        amountPaid: newAmount
      });
      
      setPaymentAmount('');
      setShowPaymentModal(null);
    }
  };

  const resetPayment = () => {
    if (showPaymentModal) {
      const date = showPaymentModal.date;
      const currentLog = vehicle.dailyLogs?.[date] || { date, status: 'UNPAID', targetAmount: 0, amountPaid: 0 };
      onUpdateDay(date, { ...currentLog, amountPaid: 0 });
      setShowPaymentModal(null);
    }
  };

  const getStatusConfig = (status: DayStatus) => {
    switch (status) {
      case 'FULL_WORK': return { icon: '🚗', label: 'Complet', color: 'text-emerald-600', bg: 'bg-emerald-50' };
      case 'HALF_WORK': return { icon: '🌗', label: 'Demi-jour', color: 'text-amber-600', bg: 'bg-amber-50' };
      case 'BREAKDOWN': return { icon: '🔧', label: 'Panne', color: 'text-orange-600', bg: 'bg-orange-50' };
      case 'REST': return { icon: '🏠', label: 'Repos', color: 'text-sky-600', bg: 'bg-sky-50' };
      default: return { icon: '⚪', label: 'Libre', color: 'text-slate-300', bg: 'bg-slate-50' };
    }
  };

  const totals = days.reduce((acc, d) => ({
    facturé: acc.facturé + (d.log.targetAmount || 0),
    payé: acc.payé + (d.log.amountPaid || 0)
  }), { facturé: 0, payé: 0 });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden relative">
        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Registre d'Activité & Facturation</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 italic">Cliquez sur l'icône pour l'état • Cliquez sur 💰 pour corriger le paiement</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['FULL_WORK', 'HALF_WORK', 'BREAKDOWN', 'REST'].map((s) => {
              const cfg = getStatusConfig(s as DayStatus);
              return (
                <div key={s} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${cfg.bg} ${cfg.color} text-[9px] font-black uppercase border border-current/10`}>
                  <span>{cfg.icon}</span> {cfg.label}
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {days.map(({ date, dayNumber, log }) => {
              const cfg = getStatusConfig(log.status);
              const balance = (log.amountPaid || 0) - (log.targetAmount || 0);
              const isDue = balance < 0;

              return (
                <div key={date} className="relative group">
                  <div className={`p-4 rounded-3xl border-2 transition-all flex flex-col h-32 ${log.status === 'UNPAID' ? 'bg-white border-slate-100' : 'bg-white border-slate-50 shadow-sm hover:border-indigo-200'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black text-slate-300">#{dayNumber}</span>
                      <button 
                        onClick={() => setSelectedDay(selectedDay === date ? null : date)}
                        className={`text-lg transition-transform hover:scale-125 ${log.status === 'UNPAID' ? 'grayscale opacity-30' : ''}`}
                      >
                        {cfg.icon}
                      </button>
                    </div>

                    <div className="mt-auto space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] font-black text-slate-400 uppercase">Facturé</span>
                        <span className="text-[10px] font-bold text-slate-600">{log.targetAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] font-black text-slate-400 uppercase">Versé</span>
                        <span className={`text-[10px] font-bold ${log.amountPaid > 0 ? 'text-emerald-600' : 'text-slate-400'}`}>{log.amountPaid.toLocaleString()}</span>
                      </div>
                      {isDue && log.targetAmount > 0 && (
                        <div className="pt-1 border-t border-slate-50 flex justify-between items-center">
                          <span className="text-[8px] font-black text-rose-400 uppercase">Dette</span>
                          <span className="text-[10px] font-black text-rose-500">{Math.abs(balance).toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    <div className="absolute inset-0 bg-indigo-600/0 group-hover:bg-indigo-600/5 rounded-3xl transition-all pointer-events-none"></div>
                    <button 
                      onClick={() => {
                        setShowPaymentModal({ date, current: log.amountPaid, target: log.targetAmount });
                        setPaymentAmount(log.amountPaid > 0 ? log.amountPaid.toString() : '');
                      }}
                      className={`absolute bottom-2 right-2 w-7 h-7 ${log.amountPaid > 0 ? 'bg-indigo-600' : 'bg-emerald-500'} text-white rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg`}
                      title={log.amountPaid > 0 ? "Modifier le paiement" : "Enregistrer un paiement"}
                    >
                      {log.amountPaid > 0 ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
                      )}
                    </button>
                  </div>

                  {selectedDay === date && (
                    <div className="absolute top-full left-0 right-0 z-20 mt-2 p-2 bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col gap-1 animate-in slide-in-from-top-2 duration-200">
                      <button onClick={() => handleStatusChange(date, 'FULL_WORK')} className="px-3 py-2 text-[9px] font-black uppercase text-emerald-600 hover:bg-emerald-50 rounded-xl flex items-center gap-2">🚗 Jour Complet</button>
                      <button onClick={() => handleStatusChange(date, 'HALF_WORK')} className="px-3 py-2 text-[9px] font-black uppercase text-amber-600 hover:bg-amber-50 rounded-xl flex items-center gap-2">🌗 Demi-Journée</button>
                      <button onClick={() => handleStatusChange(date, 'BREAKDOWN')} className="px-3 py-2 text-[9px] font-black uppercase text-orange-600 hover:bg-orange-50 rounded-xl flex items-center gap-2">🔧 En Panne</button>
                      <button onClick={() => handleStatusChange(date, 'REST')} className="px-3 py-2 text-[9px] font-black uppercase text-sky-600 hover:bg-sky-50 rounded-xl flex items-center gap-2">🏠 Au Repos</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-8 py-6 bg-slate-900 text-white flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="flex gap-12">
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Facturé (Devoir)</p>
              <p className="text-2xl font-black">{totals.facturé.toLocaleString()} <span className="text-xs font-normal opacity-50">{CURRENCY}</span></p>
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Versé (Recettes)</p>
              <p className="text-2xl font-black text-emerald-400">{totals.payé.toLocaleString()} <span className="text-xs font-normal opacity-50">{CURRENCY}</span></p>
            </div>
          </div>
          <div className="text-right">
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Reliquat Global Période</p>
             <p className={`text-3xl font-black ${totals.payé - totals.facturé < 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
               {(totals.payé - totals.facturé).toLocaleString()} <span className="text-xs font-normal opacity-50">{CURRENCY}</span>
             </p>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200">
             <div className="text-center mb-8">
                <div className={`w-16 h-16 ${showPaymentModal.current > 0 ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'} rounded-3xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner`}>
                  {showPaymentModal.current > 0 ? '✏️' : '💰'}
                </div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                  {showPaymentModal.current > 0 ? 'Modifier le Versement' : 'Encaisser un Versement'}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                  Jour {new Date(showPaymentModal.date).getDate()} • Attendu: {showPaymentModal.target.toLocaleString()} {CURRENCY}
                </p>
             </div>
             <div className="space-y-4">
                <div className="relative">
                  <input 
                    autoFocus
                    type="number" 
                    placeholder="Montant total reçu..."
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className={`w-full text-3xl font-black text-center ${showPaymentModal.current > 0 ? 'text-indigo-600' : 'text-emerald-600'} bg-slate-50 py-6 rounded-3xl border-none focus:ring-2 ${showPaymentModal.current > 0 ? 'focus:ring-indigo-500' : 'focus:ring-emerald-500'}`}
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xs">CFA</div>
                </div>
                
                <div className="flex gap-3">
                   <button 
                     onClick={() => handlePaymentSubmit('REPLACE')}
                     className={`flex-1 py-4 ${showPaymentModal.current > 0 ? 'bg-indigo-600 shadow-indigo-100' : 'bg-emerald-600 shadow-emerald-100'} text-white text-xs font-black uppercase rounded-2xl shadow-lg transition-all`}
                   >
                     {showPaymentModal.current > 0 ? 'Mettre à jour' : 'Confirmer'}
                   </button>
                   <button 
                     onClick={() => { setShowPaymentModal(null); setPaymentAmount(''); }}
                     className="flex-1 py-4 bg-slate-100 text-slate-500 text-xs font-black uppercase rounded-2xl"
                   >
                     Annuler
                   </button>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4">
                  <button 
                    onClick={() => setPaymentAmount(showPaymentModal.target.toString())}
                    className="py-2 text-[9px] font-black text-slate-500 bg-slate-50 uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-all"
                  >
                    Montant Attendu
                  </button>
                  {showPaymentModal.current > 0 && (
                    <button 
                      onClick={resetPayment}
                      className="py-2 text-[9px] font-black text-rose-500 bg-rose-50 uppercase tracking-widest rounded-xl hover:bg-rose-100 transition-all"
                    >
                      Effacer (0 CFA)
                    </button>
                  )}
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyLogTracker;
