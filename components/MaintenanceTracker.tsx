
import React, { useState, useRef } from 'react';
import { MaintenanceTask, Vehicle } from '../types';

interface MaintenanceTrackerProps {
  vehicle: Vehicle;
  onUpdate: (type: MaintenanceTask['type'], task: MaintenanceTask, index?: number) => void;
}

const MaintenanceTracker: React.FC<MaintenanceTrackerProps> = ({ vehicle, onUpdate }) => {
  const [editingTask, setEditingTask] = useState<{type: MaintenanceTask['type'], index?: number} | null>(null);
  const [tempData, setTempData] = useState<Partial<MaintenanceTask>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getStatus = (expiryDate?: string) => {
    if (!expiryDate) return { label: 'Inconnu', color: 'bg-slate-100 text-slate-400', level: 0, percent: 0 };
    const today = new Date();
    const expiry = new Date(expiryDate);
    const start = new Date(new Date(expiryDate).setFullYear(expiry.getFullYear() - 1)); // Hypothèse 1 an de validité
    
    const total = expiry.getTime() - start.getTime();
    const remaining = expiry.getTime() - today.getTime();
    const percent = Math.max(0, Math.min(100, (remaining / total) * 100));
    
    const diffDays = Math.ceil(remaining / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: 'EXPIRÉ', color: 'bg-rose-100 text-rose-600', icon: '🚨', level: 3, percent: 0 };
    if (diffDays < 7) return { label: `URGENT (${diffDays}j)`, color: 'bg-orange-100 text-orange-600', icon: '⚡', level: 2, percent };
    if (diffDays < 30) return { label: `${diffDays} jours`, color: 'bg-amber-100 text-amber-600', icon: '⚠️', level: 1, percent };
    return { label: 'À JOUR', color: 'bg-emerald-100 text-emerald-600', icon: '✅', level: 0, percent };
  };

  const handleOpenEdit = (type: MaintenanceTask['type'], record: MaintenanceTask | undefined, index?: number) => {
    setEditingTask({ type, index });
    setTempData(record || { 
      type, 
      lastDate: new Date().toISOString().split('T')[0],
      expiryDate: '',
      label: type === 'OTHER' ? '' : undefined
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempData(prev => ({ ...prev, documentUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (editingTask && tempData.expiryDate) {
      onUpdate(editingTask.type, tempData as MaintenanceTask, editingTask.index);
      setEditingTask(null);
    }
  };

  const coreTasks: { type: MaintenanceTask['type']; label: string; icon: string }[] = [
    { type: 'INSURANCE', label: 'Assurance', icon: '🛡️' },
    { type: 'TECH_VISIT', label: 'Visite Tech.', icon: '📋' },
    { type: 'OIL_CHANGE', label: 'Vidange', icon: '🛢️' }
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Papiers & Maintenance</h3>
        <button 
          onClick={() => handleOpenEdit('OTHER', undefined)}
          className="px-4 py-2 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase rounded-xl hover:bg-indigo-100 transition-all flex items-center gap-2"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4"/></svg>
          Autre Document
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coreTasks.map(task => {
          const key = task.type === 'INSURANCE' ? 'insurance' : task.type === 'TECH_VISIT' ? 'techVisit' : 'oilChange';
          const record = (vehicle.maintenance as any)[key] as MaintenanceTask | undefined;
          const status = getStatus(record?.expiryDate);
          const isEditing = editingTask?.type === task.type;

          return (
            <div key={task.type} className={`bg-white p-6 rounded-[2.5rem] border-2 transition-all group ${status.level >= 2 ? 'border-rose-100 bg-rose-50/10' : 'border-slate-50'}`}>
              <div className="flex justify-between items-start mb-6">
                <div className={`w-14 h-14 rounded-3xl flex items-center justify-center text-2xl shadow-inner ${status.level >= 2 ? 'bg-rose-50 text-rose-600' : 'bg-slate-50'}`}>
                  {task.icon}
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${status.color}`}>
                    {status.icon} {status.label}
                  </span>
                  <p className="text-[10px] font-bold text-slate-300 uppercase mt-2">Échéance: {record?.expiryDate || 'N/A'}</p>
                </div>
              </div>

              <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-4">{task.label}</h4>
              
              {/* Barre de progression de validité */}
              <div className="w-full h-2 bg-slate-100 rounded-full mb-6 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${status.level === 0 ? 'bg-emerald-500' : status.level === 1 ? 'bg-amber-500' : 'bg-rose-500'}`}
                  style={{ width: `${status.percent}%` }}
                ></div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => handleOpenEdit(task.type, record)}
                  className="flex-1 py-3 bg-slate-900 text-white text-[9px] font-black uppercase rounded-2xl hover:bg-indigo-600 transition-all shadow-lg shadow-slate-200"
                >
                  Mettre à jour
                </button>
                {record?.documentUrl && (
                  <button 
                    onClick={() => window.open(record.documentUrl, '_blank')}
                    className="w-12 h-12 bg-white border border-slate-100 text-slate-400 rounded-2xl flex items-center justify-center hover:text-indigo-600 hover:border-indigo-100 transition-all"
                    title="Voir le scan"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Autres documents personnalisés */}
        {(vehicle.maintenance?.others || []).map((other, idx) => {
          const status = getStatus(other.expiryDate);
          return (
            <div key={idx} className="bg-white p-6 rounded-[2.5rem] border-2 border-slate-50 transition-all">
              <div className="flex justify-between items-start mb-6">
                <div className="w-14 h-14 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl">📄</div>
                <span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${status.color}`}>
                   {status.icon} {status.label}
                </span>
              </div>
              <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2 truncate">{other.label || 'Document'}</h4>
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-6 italic">Expire le {other.expiryDate}</p>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => handleOpenEdit('OTHER', other, idx)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 text-[9px] font-black uppercase rounded-2xl hover:bg-slate-200"
                >
                  Modifier
                </button>
                {other.documentUrl && (
                  <button onClick={() => window.open(other.documentUrl, '_blank')} className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal d'édition */}
      {editingTask && (
        <div className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white rounded-[3rem] p-10 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-200">
             <div className="flex justify-between items-center mb-10">
                <div>
                   <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Mise à jour Document</h3>
                   <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">Digitalisation des pièces administratives</p>
                </div>
                <button onClick={() => setEditingTask(null)} className="p-3 bg-slate-100 rounded-full text-slate-400 hover:text-rose-500">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                </button>
             </div>

             <div className="space-y-6">
                {editingTask.type === 'OTHER' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Nature du document</label>
                    <input 
                      placeholder="Ex: Licence de Transport, Permis..."
                      value={tempData.label || ''}
                      onChange={(e) => setTempData({...tempData, label: e.target.value})}
                      className="w-full p-4 bg-slate-50 border-none rounded-2xl font-black text-slate-800 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Date d'effet</label>
                    <input 
                      type="date"
                      value={tempData.lastDate}
                      onChange={(e) => setTempData({...tempData, lastDate: e.target.value})}
                      className="w-full p-4 bg-slate-50 border-none rounded-2xl font-black text-slate-800"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Date d'échéance</label>
                    <input 
                      type="date"
                      value={tempData.expiryDate}
                      onChange={(e) => setTempData({...tempData, expiryDate: e.target.value})}
                      className="w-full p-4 bg-slate-50 border-none rounded-2xl font-black text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Scanner le document (Photo)</label>
                   <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`h-40 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden ${tempData.documentUrl ? 'border-indigo-500 bg-indigo-50/20' : 'border-slate-200 hover:border-indigo-400 bg-slate-50'}`}
                   >
                     {tempData.documentUrl ? (
                       <img src={tempData.documentUrl} alt="Scan preview" className="w-full h-full object-cover" />
                     ) : (
                       <>
                         <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-400 mb-2">📸</div>
                         <p className="text-[10px] font-black text-slate-400 uppercase">Appuyez pour prendre une photo</p>
                       </>
                     )}
                   </div>
                   <input type="file" ref={fileInputRef} className="hidden" accept="image/*" capture="environment" onChange={handleFileChange} />
                </div>

                <button 
                  onClick={handleSave}
                  className="w-full py-5 bg-indigo-600 text-white font-black rounded-[1.5rem] uppercase tracking-[0.2em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all"
                >
                  Valider et Enregistrer
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MaintenanceTracker;
