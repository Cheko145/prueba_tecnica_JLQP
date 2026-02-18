interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role_id: number;
  agency_id: string;
  is_active: boolean;
  created_at: Date;
  role_name: string;
  company_id: string;
}

class User {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  roleId: number;
  agencyId: string;
  isActive: boolean;
  createdAt: Date;
  roleName: string;
  companyId: string;

  constructor({ id, email, password_hash, first_name, last_name, role_id, agency_id, is_active, created_at, role_name, company_id }: UserRow) {
    this.id = id;
    this.email = email;
    this.passwordHash = password_hash;
    this.firstName = first_name;
    this.lastName = last_name;
    this.roleId = role_id;
    this.agencyId = agency_id;
    this.isActive = is_active;
    this.createdAt = created_at;
    this.roleName = role_name;
    this.companyId = company_id;
  }

  toSafeObject() {
    return {
      id: this.id,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      roleId: this.roleId,
      roleName: this.roleName,
      agencyId: this.agencyId,
      companyId: this.companyId,
      isActive: this.isActive,
      createdAt: this.createdAt,
    };
  }
}

export default User;
