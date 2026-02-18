import { Pool } from 'pg';
import { Scope, TotalSales, SaleByDay, AgencySale, CompanySale } from '../../types';

interface ScopeWhere {
  where: string;
  params: (string | number)[];
}

class PgSaleRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async getTotalSales(scope: Scope): Promise<TotalSales> {
    let query = `
      SELECT COALESCE(SUM(s.amount), 0) as total, COUNT(*) as count
      FROM sales s
    `;
    const { where, params } = this._scopeWhere(scope);
    query += where;

    const { rows } = await this.pool.query<{ total: string; count: string }>(query, params);
    return { total: parseFloat(rows[0].total), count: parseInt(rows[0].count, 10) };
  }

  async getSalesByDay(scope: Scope, days = 7): Promise<SaleByDay[]> {
    let query = `
      SELECT s.sale_date as date, COALESCE(SUM(s.amount), 0) as total, COUNT(*) as count
      FROM sales s
    `;
    const { where, params } = this._scopeWhere(scope);
    params.push(days);
    query += where + ` AND s.sale_date >= CURRENT_DATE - INTERVAL '1 day' * $${params.length}`;
    query += ` GROUP BY s.sale_date ORDER BY s.sale_date DESC`;

    const { rows } = await this.pool.query<{ date: string; total: string; count: string }>(query, params);
    return rows.map(r => ({ date: r.date, total: parseFloat(r.total), count: parseInt(r.count, 10) }));
  }

  async getTotalByAgency(scope: Scope): Promise<AgencySale[]> {
    let query = `
      SELECT a.id as agency_id, a.name as agency_name,
             COALESCE(SUM(s.amount), 0) as total, COUNT(*) as count
      FROM sales s
      JOIN agencies a ON s.agency_id = a.id
    `;
    const { where, params } = this._scopeWhere(scope, true);
    query += where + ` AND a.deleted_at IS NULL GROUP BY a.id, a.name ORDER BY total DESC`;

    const { rows } = await this.pool.query<{ agency_id: string; agency_name: string; total: string; count: string }>(query, params);
    return rows.map(r => ({
      agencyId: r.agency_id,
      agencyName: r.agency_name,
      total: parseFloat(r.total),
      count: parseInt(r.count, 10),
    }));
  }

  async getTotalByCompany(scope: Scope): Promise<CompanySale[]> {
    let query = `
      SELECT c.id as company_id, c.name as company_name,
             COALESCE(SUM(s.amount), 0) as total, COUNT(*) as count
      FROM sales s
      JOIN agencies a ON s.agency_id = a.id
      JOIN companies c ON a.company_id = c.id
    `;
    const { where, params } = this._scopeWhere(scope, true);
    query += where + ` AND a.deleted_at IS NULL AND c.deleted_at IS NULL GROUP BY c.id, c.name ORDER BY total DESC`;

    const { rows } = await this.pool.query<{ company_id: string; company_name: string; total: string; count: string }>(query, params);
    return rows.map(r => ({
      companyId: r.company_id,
      companyName: r.company_name,
      total: parseFloat(r.total),
      count: parseInt(r.count, 10),
    }));
  }

  private _scopeWhere(scope: Scope, alreadyJoined = false): ScopeWhere {
    const params: (string | number)[] = [];
    let join = '';

    if (scope.companyId && !scope.agencyId && !alreadyJoined) {
      join = ' JOIN agencies a ON s.agency_id = a.id';
    }

    let where = join + ' WHERE s.deleted_at IS NULL';

    if (scope.agencyId) {
      params.push(scope.agencyId);
      where += ` AND s.agency_id = $${params.length}`;
    } else if (scope.companyId) {
      params.push(scope.companyId);
      where += ` AND a.company_id = $${params.length}`;
    }

    return { where, params };
  }
}

export default PgSaleRepository;
