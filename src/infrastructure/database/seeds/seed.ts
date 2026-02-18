import bcrypt from 'bcryptjs';
import pool from '../connection';

interface RoleRow {
  id: number;
  name: string;
}

interface CompanyRow {
  id: string;
  name: string;
}

interface AgencyRow {
  id: string;
  name: string;
  company_id: string;
}

async function seed(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows: roles } = await client.query<RoleRow>('SELECT id, name FROM roles');
    const roleMap: Record<string, number> = {};
    for (const role of roles) {
      roleMap[role.name] = role.id;
    }

    const { rows: companies } = await client.query<CompanyRow>(`
      INSERT INTO companies (name) VALUES
        ('TechCorp'),
        ('RetailMax')
      RETURNING id, name
    `);
    const techCorp = companies[0];
    const retailMax = companies[1];

    const { rows: agencies } = await client.query<AgencyRow>(
      `
      INSERT INTO agencies (name, company_id) VALUES
        ('TechCorp - Ciudad de México', $1),
        ('TechCorp - Guadalajara', $1),
        ('RetailMax - Monterrey', $2),
        ('RetailMax - Cancún', $2)
      RETURNING id, name, company_id
    `,
      [techCorp.id, retailMax.id]
    );

    const tcCDMX = agencies[0];
    const tcGDL = agencies[1];
    const rmMTY = agencies[2];
    const rmCUN = agencies[3];

    const passwordHash = await bcrypt.hash('Password123!', 12);

    await client.query(
      `
      INSERT INTO users (email, password_hash, first_name, last_name, role_id, agency_id) VALUES
        ('superadmin@demo.com', $1, 'Super', 'Admin', $2, $3),
        ('companyadmin@techcorp.com', $1, 'Carlos', 'García', $4, $3),
        ('manager@techcorp-cdmx.com', $1, 'Ana', 'López', $5, $3),
        ('manager@techcorp-gdl.com', $1, 'Luis', 'Martínez', $5, $6),
        ('analyst@techcorp-cdmx.com', $1, 'María', 'Hernández', $7, $3),
        ('companyadmin@retailmax.com', $1, 'Pedro', 'Sánchez', $4, $8),
        ('manager@retailmax-mty.com', $1, 'Sofía', 'Ramírez', $5, $8),
        ('analyst@retailmax-cun.com', $1, 'Diego', 'Torres', $7, $9)
    `,
      [
        passwordHash,
        roleMap['SUPER_ADMIN'],
        tcCDMX.id,
        roleMap['COMPANY_ADMIN'],
        roleMap['AGENCY_MANAGER'],
        tcGDL.id,
        roleMap['ANALYST'],
        rmMTY.id,
        rmCUN.id,
      ]
    );

    // Generar ventas random de los últimos 10 días
    const salesValues: string[] = [];
    const salesParams: (string | number)[] = [];
    let paramIdx = 1;
    const allAgencies = [tcCDMX, tcGDL, rmMTY, rmCUN];

    for (let dayOffset = 0; dayOffset < 10; dayOffset++) {
      for (const agency of allAgencies) {
        const numSales = Math.floor(Math.random() * 3) + 1;
        for (let s = 0; s < numSales; s++) {
          const amount = (Math.random() * 5000 + 500).toFixed(2);
          const descriptions = ['Venta de producto A', 'Servicio premium', 'Licencia mensual', 'Consultoría', 'Soporte técnico'];
          const desc = descriptions[Math.floor(Math.random() * descriptions.length)];

          salesValues.push(`($${paramIdx++}, $${paramIdx++}, $${paramIdx++}, CURRENT_DATE - INTERVAL '${dayOffset} days')`);
          salesParams.push(agency.id, amount, desc);
        }
      }
    }

    await client.query(
      `INSERT INTO sales (agency_id, amount, description, sale_date) VALUES ${salesValues.join(', ')}`,
      salesParams
    );

    await client.query('COMMIT');

    console.log('Seed ejecutado correctamente');
    console.log('\nUsuarios de prueba (password: Password123!):');
    console.log('  superadmin@demo.com          - SUPER_ADMIN');
    console.log('  companyadmin@techcorp.com     - COMPANY_ADMIN (TechCorp)');
    console.log('  manager@techcorp-cdmx.com     - AGENCY_MANAGER (TechCorp CDMX)');
    console.log('  manager@techcorp-gdl.com      - AGENCY_MANAGER (TechCorp GDL)');
    console.log('  analyst@techcorp-cdmx.com     - ANALYST (TechCorp CDMX)');
    console.log('  companyadmin@retailmax.com    - COMPANY_ADMIN (RetailMax)');
    console.log('  manager@retailmax-mty.com     - AGENCY_MANAGER (RetailMax MTY)');
    console.log('  analyst@retailmax-cun.com     - ANALYST (RetailMax CUN)');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en seed:', (error as Error).message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(() => process.exit(1));
