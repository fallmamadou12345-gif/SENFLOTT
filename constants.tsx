
import { Vehicle } from './types';

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'v1',
    plateNumber: 'SENIRAN AA-091-CA',
    driverName: 'CHEIKH DIOP',
    ownerName: 'SOULEYMANE BA',
    model: 'Taxi Classic',
    firstCirculationDate: '2025-12-01',
    dailyTarget: 15000,
    fixedCharges: [
      { id: 'fc1', label: 'CONNECTION GPS', amount: 2000 },
      { id: 'fc2', label: 'Droit Stationnement', amount: 2000 },
      { id: 'fc3', label: 'Assurance (Mensuelle)', amount: 19000 }
    ],
    maintenance: {
      oilChange: { type: 'OIL_CHANGE', lastDate: '2026-01-15', expiryDate: '2026-04-15' },
      techVisit: { type: 'TECH_VISIT', lastDate: '2025-12-01', expiryDate: '2026-06-01' },
      insurance: { type: 'INSURANCE', lastDate: '2026-01-20', expiryDate: '2027-01-20' }
    },
    dailyLogs: {},
    transactions: [
      { id: 't1', date: '2026-01-11', designation: 'Versement Journalier', amount: 15000, type: 'VERSEMENT' },
    ]
  }
];

export const CURRENCY = 'CFA';
export const DAILY_TARGET = 15000; // Versement par défaut global
