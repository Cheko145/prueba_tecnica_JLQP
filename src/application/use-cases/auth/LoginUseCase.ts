import PgUserRepository from '../../../infrastructure/repositories/UserRepository';
import AuthService from '../../services/AuthService';

class LoginUseCase {
  private userRepository: PgUserRepository;
  private authService: AuthService;

  constructor(userRepository: PgUserRepository, authService: AuthService) {
    this.userRepository = userRepository;
    this.authService = authService;
  }

  async execute({ email, password }: { email: string; password: string }) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw Object.assign(new Error('Credenciales inválidas'), { statusCode: 401 });
    }

    if (!user.isActive) {
      throw Object.assign(new Error('Cuenta deshabilitada'), { statusCode: 403 });
    }

    const isValidPassword = await this.authService.comparePasswords(password, user.passwordHash);
    if (!isValidPassword) {
      throw Object.assign(new Error('Credenciales inválidas'), { statusCode: 401 });
    }

    const token = this.authService.generateToken({
      userId: user.id,
      email: user.email,
      roleId: user.roleId,
      roleName: user.roleName,
      agencyId: user.agencyId,
      companyId: user.companyId,
    });

    return {
      token,
      user: user.toSafeObject(),
    };
  }
}

export default LoginUseCase;