import { AuthTokenPayload, Scope } from './index';

declare global {
  namespace Express {
    interface Request {
      user: AuthTokenPayload;
      scope: Scope;
    }
  }
}

export {};
