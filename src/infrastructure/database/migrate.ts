import fs from 'fs';
import path from 'path';
import pool from './connection';

async function runMigrations(): Promise<void> {
  const client = await pool.connect();
  try {
    const migrationsDir = path.join(__dirname, 'migrations');
    const files = fs
      .readdirSync(migrationsDir)
      .filter((f: string) => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      console.log(`Ejecutando migración: ${file}`);
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await client.query(sql);
      console.log(`Migración ${file} completada`);
    }

    console.log('Migraciones ejecutadas correctamente');
  } catch (error) {
    console.error('Error en migración:', (error as Error).message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations().catch(() => process.exit(1));
