# prueba_tecnica — API REST Multi-Tenant Dashboard

API construida con Node.js, TypeScript y Express. Conecta a una base de datos PostgreSQL en Supabase y expone endpoints para gestionar usuarios y ver métricas de ventas, con un sistema de roles que controla qué puede ver cada quien.

## Stack

- Node.js v22 + TypeScript 5
- Express 5
- PostgreSQL (Supabase)
- JWT para autenticación, bcrypt para contraseñas

## Estructura del proyecto

```
src/
├── types/           → tipos e interfaces compartidos
├── domain/          → entidades (User, Agency, Role)
├── application/     → lógica de negocio (casos de uso y servicios)
├── infrastructure/  → acceso a datos (repositorios PostgreSQL, migraciones)
└── interfaces/      → todo lo HTTP: controllers, rutas, middlewares, validadores
app.ts               → punto de entrada
```

La idea es Clean Architecture: la lógica de negocio no sabe nada de Express ni de Postgres. Cada capa solo depende de la que tiene debajo.

## Cómo levantar el proyecto

**1. Instalar dependencias**

```bash
npm install
```

**2. Crear el archivo `.env`** con tus credenciales de Supabase:

```env
DATABASE_URL=postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
JWT_SECRET=cambia_esto_por_algo_seguro
JWT_EXPIRES_IN=24h
PORT=3000
NODE_ENV=development
```

> La `DATABASE_URL` la encontrás en Supabase → Settings → Database → Connection pooling → URI

**3. Crear tablas y cargar datos de prueba**

```bash
npm run setup
```

**4. Levantar el servidor**

```bash
npm run dev       # modo desarrollo con ts-node
npm run build     # compila TypeScript a dist/
npm start         # producción (requiere build previo)
```

Corre en `http://localhost:3000`.

---

## Roles y permisos

El sistema tiene 4 roles. Cada usuario solo puede ver los datos de su propio scope (compañía o agencia), esto se resuelve en el servidor — no hay forma de saltárselo desde el cliente.

| Rol | Qué puede ver | Puede crear usuarios |
|-----|--------------|---------------------|
| `SUPER_ADMIN` | Todo el sistema | Sí, en cualquier agencia |
| `COMPANY_ADMIN` | Solo su compañía | Sí, en agencias de su compañía |
| `AGENCY_MANAGER` | Solo su agencia | No |
| `ANALYST` | Solo su agencia | No |

## Usuarios de prueba

Contraseña de todos: `Password123!`

| Email | Rol |
|-------|-----|
| superadmin@demo.com | SUPER_ADMIN |
| companyadmin@techcorp.com | COMPANY_ADMIN (TechCorp) |
| manager@techcorp-cdmx.com | AGENCY_MANAGER (TechCorp CDMX) |
| manager@techcorp-gdl.com | AGENCY_MANAGER (TechCorp GDL) |
| analyst@techcorp-cdmx.com | ANALYST (TechCorp CDMX) |
| companyadmin@retailmax.com | COMPANY_ADMIN (RetailMax) |
| manager@retailmax-mty.com | AGENCY_MANAGER (RetailMax MTY) |
| analyst@retailmax-cun.com | ANALYST (RetailMax CUN) |

---

## Endpoints

### `GET /api/health`
Sin autenticación. Solo para verificar que el servidor responde.

---

### `POST /api/auth/login`
Sin autenticación. Devuelve un JWT para usar en el resto de endpoints.

```json
// body
{ "email": "superadmin@demo.com", "password": "Password123!" }

// respuesta
{ "token": "eyJ...", "user": { "id", "email", "roleName", ... } }
```

---

### `GET /api/users`
Requiere token. Solo accesible para `SUPER_ADMIN` y `COMPANY_ADMIN`.

Acepta `?page=1&limit=10` como query params. Devuelve la lista de usuarios dentro del scope del usuario autenticado más la info de paginación.

### `POST /api/users`
Requiere token. Solo `SUPER_ADMIN` y `COMPANY_ADMIN`.

```json
// body
{
  "email": "nuevo@ejemplo.com",
  "password": "MiPassword123!",
  "firstName": "Juan",
  "lastName": "Pérez",
  "roleId": 4,
  "agencyId": "uuid-de-la-agencia"
}
```

Los IDs de rol son: 1 = SUPER_ADMIN, 2 = COMPANY_ADMIN, 3 = AGENCY_MANAGER, 4 = ANALYST. Un COMPANY_ADMIN no puede asignar roles superiores al suyo ni crear usuarios fuera de su compañía.

---

### `GET /api/dashboard/summary`
Requiere token. Accesible para cualquier rol.

Devuelve el total de ventas y el desglose de los últimos 7 días. Si el rol es `COMPANY_ADMIN` también incluye el desglose por agencia; si es `SUPER_ADMIN` además incluye el desglose por compañía.

### `GET /api/dashboard/export/csv`
Requiere token. Accesible para cualquier rol.

Descarga el mismo resumen del dashboard en formato CSV. El archivo incluye el desglose que corresponda según el rol.

---

## Scripts

```bash
npm run dev       # ts-node (desarrollo)
npm run build     # compila a dist/
npm start         # corre dist/app.js
npm run migrate   # crea las tablas
npm run seed      # carga datos de prueba
npm run setup     # migrate + seed
```