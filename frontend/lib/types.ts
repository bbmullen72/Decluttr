export type AccountStatus = 'healthy' | 'warning' | 'critical';
export type AccountType = 'gmail' | 'drive' | 'dropbox' | 'slack' | 'icloud' | (string & {});

export interface BreakdownItem {
  label: string;
  value: number;
  unit: string;
  icon?: string;
}

export interface AccountNode {
  id: string;
  name: string;
  type: AccountType;
  status: AccountStatus;
  healthScore: number;
  darkDataRatio: number;
  storageUsed: string;
  storageTotal: string;
  storagePercent: number;
  growthRate: number;
  redundancy: number;
  lastScan: string;
  sparklineData: number[];
  diagnostic: string;
  breakdown: BreakdownItem[];
  recommendations: string[];
  nodeId: string;
}

export interface GlobalStats {
  totalDarkData: string;
  accountsAtRisk: number;
  totalAccounts: number;
  avgGrowthRate: number;
  estimatedCost: number;
  globalHealthScore: number;
  totalStorageGB: number;
  usedStorageGB: number;
}
