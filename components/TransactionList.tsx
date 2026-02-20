
import React, { useState } from 'react';
import { Transaction } from '../types';
import { CURRENCY } from '../constants';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete?: (id: string) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Date</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Désignation</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-center w-24">Preuve</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Dépenses</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Versement</th>
              {onDelete && <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-center w-10">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 text-sm text-slate-600">{new Date(t.date).toLocaleDateString('fr-FR')}</td>
                <td className="px-6 py-4 text-sm font-medium text-slate-900">{t.designation}</td>
                <td className="px-6 py-4 text-center">
                  {t.justification ? (
                    <button 
                      onClick={() => setSelectedImage(t.justification!)}
                      className="text-indigo-600 hover:text-indigo-800 p-1 bg-indigo-50 rounded-lg"
                      title="Voir le justificatif"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </button>
                  ) : (
                    <span className="text-slate-300 text-xs">-</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-right font-semibold text-rose-500">
                  {t.type === 'DEPENSE' ? `${t.amount.toLocaleString()} ${CURRENCY}` : '-'}
                </td>
                <td className="px-6 py-4 text-sm text-right font-semibold text-emerald-500">
                  {t.type === 'VERSEMENT' ? `${t.amount.toLocaleString()} ${CURRENCY}` : '-'}
                </td>
                {onDelete && (
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => onDelete(t.id)}
                      className="text-slate-300 hover:text-rose-500 p-1"
                      title="Supprimer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-slate-400 italic">
                  Aucune transaction enregistrée.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-4xl w-full max-h-[90vh] flex items-center justify-center">
             <img src={selectedImage} alt="Justificatif" className="max-w-full max-h-full rounded-xl object-contain shadow-2xl" />
             <button className="absolute -top-12 right-0 text-white flex items-center gap-2 font-bold">
               FERMER <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionList;
