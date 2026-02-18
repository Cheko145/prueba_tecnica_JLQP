import { Pool } from 'pg';

interface RoleRow {
  id: number;
  name: string;
}

class PgRoleRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findById(id: number): Promise<RoleRow | null> {
    const { rows } = await this.pool.query<RoleRow>('SELECT * FROM roles WHERE id = $1', [id]);
    return rows[0] || null;
  }
}

export default PgRoleRepository;
