
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Vehicle, FleetStats } from '../types';
import { CURRENCY } from '../constants';

interface DashboardProps {
  vehicle: Vehicle;
}

const Dashboard: React.FC<DashboardProps> = ({ vehicle }) => {
  const stats: FleetStats = React.useMemo(() => {
    const totalVersements = vehicle.transactions
      .filter(t => t.type === 'VERSEMENT')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalDepenses = vehicle.transactions
      .filter(t => t.type === 'DEPENSE')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      totalVersements,
      totalDepenses,
      solde: totalVersements - totalDepenses
    };
  }, [vehicle.transactions]); // Dependency updated to transactions

  const chartData = [
    { name: 'Revenus', value: stats.totalVersements, color: '#10b981' },
    { name: 'Dépenses', value: stats.totalDepenses, color: '#ef4444' },
  ];

  const pieData = [
    { name: 'Profit', value: Math.max(0, stats.solde), color: '#6366f1' },
    { name: 'Dépenses', value: stats.totalDepenses, color: '#fca5a5' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-1">Versements Période</p>
          <h3 className="text-2xl font-bold text-emerald-600">
            {stats.totalVersements.toLocaleString()} <span className="text-sm font-normal text-slate-400">{CURRENCY}</span>
          </h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-1">Dépenses Période</p>
          <h3 className="text-2xl font-bold text-rose-600">
            {stats.totalDepenses.toLocaleString()} <span className="text-sm font-normal text-slate-400">{CURRENCY}</span>
          </h3>
        </div>
        <div className={`bg-white p-6 rounded-2xl shadow-sm border ${stats.solde >= 0 ? 'border-indigo-100 bg-indigo-50/30' : 'border-rose-100 bg-rose-50/30'}`}>
          <p className="text-sm font-medium text-slate-500 mb-1">Solde de la Période</p>
          <h3 className={`text-2xl font-bold ${stats.solde >= 0 ? 'text-indigo-700' : 'text-rose-700'}`}>
            {stats.solde.toLocaleString()} <span className="text-sm font-normal text-slate-400">{CURRENCY}</span>
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80">
          <h4 className="text-lg font-semibold mb-4">Flux Financier</h4>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: number) => `${value.toLocaleString()} ${CURRENCY}`} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-80">
          <h4 className="text-lg font-semibold mb-4">Répartition Périodique</h4>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => `${value.toLocaleString()} ${CURRENCY}`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-2">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-slate-600">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
