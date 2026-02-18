import { Router, Request, Response, NextFunction } from 'express';
import authMiddleware from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/authorizationMiddleware';
import { createUserValidation } from '../../validators/userValidator';
import { validate } from '../../validators/authValidator';
import Role from '../../../domain/entities/Role';
import UserController from '../controllers/UserController';

function createUserRoutes(userController: UserController): Router {
  const router = Router();

  router.get(
    '/',
    authMiddleware,
    authorize(Role.SUPER_ADMIN, Role.COMPANY_ADMIN),
    (req: Request, res: Response, next: NextFunction) => userController.getUsers(req, res, next)
  );

  router.post(
    '/',
    authMiddleware,
    authorize(Role.SUPER_ADMIN, Role.COMPANY_ADMIN),
    createUserValidation,
    validate,
    (req: Request, res: Response, next: NextFunction) => userController.createUser(req, res, next)
  );

  return router;
}

export default createUserRoutes;
