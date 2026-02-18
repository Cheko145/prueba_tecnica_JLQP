import { Router } from 'express';
import authMiddleware from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/authorizationMiddleware';
import DashboardController from '../controllers/DashboardController';

function createDashboardRoutes(dashboardController: DashboardController): Router {
  const router = Router();

  router.get(
    '/summary',
    authMiddleware,
    authorize(),
    (req, res, next) => dashboardController.getSummary(req, res, next)
  );

  router.get(
    '/export/csv',
    authMiddleware,
    authorize(),
    (req, res, next) => dashboardController.exportCsv(req, res, next)
  );

  return router;
}

export default createDashboardRoutes;
