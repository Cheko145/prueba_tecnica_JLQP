import pool from './infrastructure/database/connection';
import PgUserRepository from './infrastructure/repositories/UserRepository';
import PgAgencyRepository from './infrastructure/repositories/AgencyRepository';
import PgSaleRepository from './infrastructure/repositories/SaleRepository';
import PgRoleRepository from './infrastructure/repositories/RoleRepository';
import AuthService from './application/services/AuthService';
import LoginUseCase from './application/use-cases/auth/LoginUseCase';
import GetUsersUseCase from './application/use-cases/users/GetUsersUseCase';
import CreateUserUseCase from './application/use-cases/users/CreateUserUseCase';
import GetDashboardSummaryUseCase from './application/use-cases/dashboard/GetDashboardSummaryUseCase';
import AuthController from './interfaces/http/controllers/AuthController';
import UserController from './interfaces/http/controllers/UserController';
import DashboardController from './interfaces/http/controllers/DashboardController';

function createContainer() {
  const userRepo = new PgUserRepository(pool);
  const agencyRepo = new PgAgencyRepository(pool);
  const saleRepo = new PgSaleRepository(pool);
  const roleRepo = new PgRoleRepository(pool);
  const authService = new AuthService();

  const loginUseCase = new LoginUseCase(userRepo, authService);
  const getUsersUseCase = new GetUsersUseCase(userRepo);
  const createUserUseCase = new CreateUserUseCase(userRepo, agencyRepo, roleRepo, authService);
  const getDashboardSummaryUseCase = new GetDashboardSummaryUseCase(saleRepo);

  const authController = new AuthController(loginUseCase);
  const userController = new UserController(getUsersUseCase, createUserUseCase);
  const dashboardController = new DashboardController(getDashboardSummaryUseCase);

  return { authController, userController, dashboardController };
}

export default createContainer;
