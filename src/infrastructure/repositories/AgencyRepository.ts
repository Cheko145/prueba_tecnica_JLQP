import { Pool } from 'pg';
import Agency from '../../domain/entities/Agency';

interface AgencyRow {
  id: string;
  name: string;
  company_id: string;
  created_at: Date;
  updated_at: Date;
}

class PgAgencyRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async findById(id: string): Promise<Agency | null> {
    const { rows } = await this.pool.query<AgencyRow>(
      'SELECT * FROM agencies WHERE id = $1 AND deleted_at IS NULL',
      [id]
    );
    return rows[0] ? new Agency(rows[0]) : null;
  }
}

export default PgAgencyRepository;
