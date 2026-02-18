import { Pool } from 'pg';
import config from '../../config';

const pool = new Pool({
  connectionString: config.database.connectionString,
  ssl: config.database.ssl,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err: Error) => {
  console.error('Error inesperado en conexión idle:', err);
  process.exit(-1);
});

export default pool;