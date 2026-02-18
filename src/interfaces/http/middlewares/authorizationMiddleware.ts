import { Request, Response, NextFunction } from 'express';
import Role from '../../../domain/entities/Role';
import { AuthTokenPayload, Scope } from '../../../types';

function authorize(...allowedRoles: string[]): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Autenticación requerida' });
      return;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.roleName)) {
      res.status(403).json({ error: 'Permisos insuficientes' });
      return;
    }

    req.scope = buildScope(req.user);
    next();
  };
}

// Determina qué datos puede ver el usuario según su rol
function buildScope(user: AuthTokenPayload): Scope {
  if (user.roleName === Role.SUPER_ADMIN) {
    return {}; // ve todo
  }
  if (user.roleName === Role.COMPANY_ADMIN) {
    return { companyId: user.companyId };
  }
  // AGENCY_MANAGER y ANALYST solo ven su agencia
  return { companyId: user.companyId, agencyId: user.agencyId };
}

export { authorize };
