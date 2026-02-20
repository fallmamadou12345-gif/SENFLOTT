
import React, { useState } from 'react';
import { Vehicle, FixedCharge, Transaction } from '../types';
import { CURRENCY } from '../constants';

interface FixedChargesTrackerProps {
  vehicle: Vehicle;
  selectedPeriod: string;
  onPayCharge: (charge: FixedCharge) => void;
  onAddCharge: (label: string, amount: number) => void;
  onUpdateCharge: (id: string, label: string, amount: number) => void;
  onRemoveCharge: (id: string) => void;
}

const FixedChargesTracker: React.FC<FixedChargesTrackerProps> = ({ 
  vehicle, 
  selectedPeriod, 
  onPayCharge,
  onAddCharge,
  onUpdateCharge,
  onRemoveCharge
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newAmount, setNewAmount] = useState('');

  // États pour l'édition
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editAmount, setEditAmount] = useState('');

  // On considère une charge payée si une transaction de type DEPENSE existe pour ce mois
  const isPaid = (charge: FixedCharge) => {
    if (selectedPeriod === 'ALL') return false;
    return vehicle.transactions.some(t => {
      const tDate = new Date(t.date);
      const tPeriod = `${tDate.getFullYear()}-${String(tDate.getMonth() + 1).padStart(2, '0')}`;
      return tPeriod === selectedPeriod && t.type === 'DEPENSE' && (t.designation.includes(charge.label) || t.fixedChargeId === charge.id);
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLabel && newAmount) {
      onAddCharge(newLabel, parseInt(newAmount));
      setNewLabel('');
      setNewAmount('');
      setShowAddForm(false);
    }
  };

  const startEditing = (charge: FixedCharge) => {
    setEditingId(charge.id);
    setEditLabel(charge.label);
    setEditAmount(charge.amount.toString());
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId && editLabel && editAmount) {
      onUpdateCharge(editingId, editLabel, parseInt(editAmount));
      setEditingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
        <div>
          <h4 className="text-sm font-black text-slate-800 uppercase tracking-widest">Charges Fixes Mensuelles</h4>
          <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Abonnements & Taxes Récurrentes</p>
        </div>
        <button 
          onClick={() => { setShowAddForm(!showAddForm); setEditingId(null); }}
          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/></svg>
        </button>
      </div>

      <div className="p-6 space-y-4">
        {showAddForm && (
          <form onSubmit={handleAddSubmit} className="p-4 bg-indigo-50 rounded-2xl space-y-3 mb-4 animate-in slide-in-from-top-2 duration-200">
            <p className="text-[10px] font-black text-indigo-600 uppercase mb-1">Nouvelle Charge Fixe</p>
            <input 
              type="text" 
              placeholder="Nom (ex: GPS, Parking...)" 
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              className="w-full px-4 py-2 bg-white rounded-xl text-sm font-bold border-none focus:ring-2 focus:ring-indigo-500"
            />
            <input 
              type="number" 
              placeholder="Montant" 
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              className="w-full px-4 py-2 bg-white rounded-xl text-sm font-bold border-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase rounded-lg">Ajouter</button>
              <button type="button" onClick={() => setShowAddForm(false)} className="flex-1 py-2 bg-white text-slate-500 text-[10px] font-black uppercase rounded-lg">Annuler</button>
            </div>
          </form>
        )}

        {vehicle.fixedCharges.length === 0 && !showAddForm && (
          <p className="text-center py-4 text-slate-400 text-xs italic">Aucune charge fixe configurée.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicle.fixedCharges.map(charge => {
            const paid = isPaid(charge);
            const isEditing = editingId === charge.id;

            if (isEditing) {
              return (
                <form key={charge.id} onSubmit={handleUpdateSubmit} className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/30 space-y-3 animate-in fade-in duration-200">
                   <input 
                    type="text" 
                    value={editLabel}
                    onChange={(e) => setEditLabel(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white rounded-lg text-xs font-bold border-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <input 
                    type="number" 
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white rounded-lg text-xs font-bold border-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="flex-1 py-1.5 bg-indigo-600 text-white text-[10px] font-black uppercase rounded-lg">Sauver</button>
                    <button type="button" onClick={() => setEditingId(null)} className="flex-1 py-1.5 bg-white text-slate-500 text-[10px] font-black uppercase rounded-lg">Annuler</button>
                  </div>
                </form>
              );
            }

            return (
              <div key={charge.id} className={`p-4 rounded-2xl border transition-all ${paid ? 'bg-emerald-50/30 border-emerald-100' : 'bg-white border-slate-100'}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg ${paid ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                    {paid ? 'Payé' : 'À Payer'}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => startEditing(charge)} className="text-slate-300 hover:text-indigo-600 transition-colors">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>
                    </button>
                    <button onClick={() => onRemoveCharge(charge.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                  </div>
                </div>
                <h5 className="font-bold text-slate-800 text-sm">{charge.label}</h5>
                <p className="text-lg font-black text-slate-900 mt-1">{charge.amount.toLocaleString()} <span className="text-[10px] font-normal opacity-50">{CURRENCY}</span></p>
                
                {!paid && selectedPeriod !== 'ALL' && (
                  <button 
                    onClick={() => onPayCharge(charge)}
                    className="w-full mt-3 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    Valider Paiement
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FixedChargesTracker;
