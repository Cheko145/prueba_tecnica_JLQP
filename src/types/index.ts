export interface AuthTokenPayload {
  userId: string;
  email: string;
  roleId: number;
  roleName: string;
  agencyId: string;
  companyId: string;
}

export interface Scope {
  companyId?: string;
  agencyId?: string;
}

export interface TotalSales {
  total: number;
  count: number;
}

export interface SaleByDay {
  date: string;
  total: number;
  count: number;
}

export interface AgencySale {
  agencyId: string;
  agencyName: string;
  total: number;
  count: number;
}

export interface CompanySale {
  companyId: string;
  companyName: string;
  total: number;
  count: number;
}

export interface DashboardSummary {
  totalSales: TotalSales;
  salesByDay: SaleByDay[];
  totalByAgency?: AgencySale[];
  totalByCompany?: CompanySale[];
}
