interface AgencyRow {
  id: string;
  name: string;
  company_id: string;
  created_at: Date;
  updated_at: Date;
}

class Agency {
  id: string;
  name: string;
  companyId: string;
  createdAt: Date;
  updatedAt: Date;

  constructor({ id, name, company_id, created_at, updated_at }: AgencyRow) {
    this.id = id;
    this.name = name;
    this.companyId = company_id;
    this.createdAt = created_at;
    this.updatedAt = updated_at;
  }
}

export default Agency;
