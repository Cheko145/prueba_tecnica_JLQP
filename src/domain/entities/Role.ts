const Role = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  COMPANY_ADMIN: 'COMPANY_ADMIN',
  AGENCY_MANAGER: 'AGENCY_MANAGER',
  ANALYST: 'ANALYST',
} as const;

export type RoleName = typeof Role[keyof typeof Role];

export default Role;
