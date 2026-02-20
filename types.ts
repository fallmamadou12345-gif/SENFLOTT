
export type TransactionType = 'VERSEMENT' | 'DEPENSE';

export interface Transaction {
  id: string;
  date: string;
  designation: string;
  amount: number;
  type: TransactionType;
  justification?: string;
  isFixedCharge?: boolean;
  fixedChargeId?: string;
}

export type DayStatus = 'FULL_WORK' | 'HALF_WORK' | 'BREAKDOWN' | 'REST' | 'UNPAID';

export interface DailyLog {
  date: string;
  status: DayStatus;
  targetAmount: number;
  amountPaid: number;
  note?: string;
}

export interface FixedCharge {
  id: string;
  label: string;
  amount: number;
}

export interface MaintenanceTask {
  id?: string;
  type: 'OIL_CHANGE' | 'TECH_VISIT' | 'INSURANCE' | 'OTHER';
  label?: string; // Pour les types 'OTHER'
  lastDate: string;
  expiryDate: string;
  notes?: string;
  documentUrl?: string; // Photo du document scanné
}

export interface FleetStats {
  totalVersements: number;
  totalDepenses: number;
  solde: number;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  driverName: string;
  ownerName: string;
  model: string;
  firstCirculationDate: string;
  dailyTarget: number;
  transactions: Transaction[];
  maintenance: {
    oilChange?: MaintenanceTask;
    techVisit?: MaintenanceTask;
    insurance?: MaintenanceTask;
    others?: MaintenanceTask[];
  };
  fixedCharges: FixedCharge[];
  dailyLogs: Record<string, DailyLog>;
}
