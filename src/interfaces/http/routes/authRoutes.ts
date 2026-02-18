import { Router, Request, Response, NextFunction } from 'express';
import { loginValidation, validate } from '../../validators/authValidator';
import AuthController from '../controllers/AuthController';

function createAuthRoutes(authController: AuthController): Router {
  const router = Router();

  router.post('/login', loginValidation, validate, (req: Request, res: Response, next: NextFunction) => {
    authController.login(req, res, next);
  });

  return router;
}

export default createAuthRoutes;
