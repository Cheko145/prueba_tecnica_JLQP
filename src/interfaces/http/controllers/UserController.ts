import { Request, Response, NextFunction } from 'express';
import GetUsersUseCase from '../../../application/use-cases/users/GetUsersUseCase';
import CreateUserUseCase from '../../../application/use-cases/users/CreateUserUseCase';

class UserController {
  private getUsersUseCase: GetUsersUseCase;
  private createUserUseCase: CreateUserUseCase;

  constructor(getUsersUseCase: GetUsersUseCase, createUserUseCase: CreateUserUseCase) {
    this.getUsersUseCase = getUsersUseCase;
    this.createUserUseCase = createUserUseCase;
  }

  async getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = Math.min(parseInt(req.query.limit as string, 10) || 10, 100);

      const result = await this.getUsersUseCase.execute(req.scope, { page, limit });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async createUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await this.createUserUseCase.execute(req.scope, req.body);
      res.status(201).json({ data: user });
    } catch (error) {
      next(error);
    }
  }
}

export default UserController;
