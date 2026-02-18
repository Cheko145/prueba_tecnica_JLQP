import { Pool } from 'pg';
import User from '../../domain/entities/User';
import { Scope } from '../../types';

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

interface CreateUserData {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  roleId: number;
  agencyId: string;
}

class PgUserRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findByEmail(email: string): Promise<User | null> {
    const { rows } = await this.pool.query<UserRow>(
      `SELECT u.*, r.name as role_name, a.company_id
       FROM users u
       JOIN roles r ON u.role_id = r.id
       JOIN agencies a ON u.agency_id = a.id
       WHERE u.email = $1 AND u.deleted_at IS NULL`,
      [email]
    );
    return rows[0] ? new User(rows[0]) : null;
  }

  async findById(id: string): Promise<User | null> {
    const { rows } = await this.pool.query<UserRow>(
      `SELECT u.*, r.name as role_name, a.company_id
       FROM users u
       JOIN roles r ON u.role_id = r.id
       JOIN agencies a ON u.agency_id = a.id
       WHERE u.id = $1 AND u.deleted_at IS NULL`,
      [id]
    );
    return rows[0] ? new User(rows[0]) : null;
  }

  async findAll(scope: Scope, { page = 1, limit = 10 }: { page?: number; limit?: number }): Promise<User[]> {
    const offset = (page - 1) * limit;
    let query = `
      SELECT u.*, r.name as role_name, a.company_id
      FROM users u
      JOIN roles r ON u.role_id = r.id
      JOIN agencies a ON u.agency_id = a.id
      WHERE u.deleted_at IS NULL
    `;
    const params: (string | number)[] = [];
    let idx = 1;

    if (scope.agencyId) {
      query += ` AND u.agency_id = $${idx++}`;
      params.push(scope.agencyId);
    } else if (scope.companyId) {
      query += ` AND a.company_id = $${idx++}`;
      params.push(scope.companyId);
    }

    // Si no es SUPER_ADMIN, no mostrar usuarios con ese rol
    if (scope.companyId || scope.agencyId) {
      query += ` AND r.name != 'SUPER_ADMIN'`;
    }

    query += ` ORDER BY u.created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    params.push(limit, offset);

    const { rows } = await this.pool.query<UserRow>(query, params);
    return rows.map(row => new User(row));
  }

  async create(userData: CreateUserData): Promise<User> {
    const { rows } = await this.pool.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, first_name, last_name, role_id, agency_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [userData.email, userData.passwordHash, userData.firstName, userData.lastName, userData.roleId, userData.agencyId]
    );
    return this.findById(rows[0].id) as Promise<User>;
  }

  async count(scope: Scope): Promise<number> {
    let query = `
      SELECT COUNT(*) as total
      FROM users u
      JOIN roles r ON u.role_id = r.id
      JOIN agencies a ON u.agency_id = a.id
      WHERE u.deleted_at IS NULL
    `;
    const params: string[] = [];
    let idx = 1;

    if (scope.agencyId) {
      query += ` AND u.agency_id = $${idx++}`;
      params.push(scope.agencyId);
    } else if (scope.companyId) {
      query += ` AND a.company_id = $${idx++}`;
      params.push(scope.companyId);
    }

    if (scope.companyId || scope.agencyId) {
      query += ` AND r.name != 'SUPER_ADMIN'`;
    }

    const { rows } = await this.pool.query<{ total: string }>(query, params);
    return parseInt(rows[0].total, 10);
  }
}

export default PgUserRepository;
