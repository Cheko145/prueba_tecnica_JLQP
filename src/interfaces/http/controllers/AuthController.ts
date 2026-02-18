import { Request, Response, NextFunction } from 'express';
import LoginUseCase from '../../../application/use-cases/auth/LoginUseCase';

class AuthController {
  private loginUseCase: LoginUseCase;

  constructor(loginUseCase: LoginUseCase) {
    this.loginUseCase = loginUseCase;
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body as { email: string; password: string };
      const result = await this.loginUseCase.execute({ email, password });
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export default AuthController;
