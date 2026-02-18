import PgUserRepository from '../../../infrastructure/repositories/UserRepository';
import PgAgencyRepository from '../../../infrastructure/repositories/AgencyRepository';
import PgRoleRepository from '../../../infrastructure/repositories/RoleRepository';
import AuthService from '../../services/AuthService';
import { Scope } from '../../../types';

interface CreateUserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleId: number;
  agencyId: string;
}

class CreateUserUseCase {
  private userRepository: PgUserRepository;
  private agencyRepository: PgAgencyRepository;
  private roleRepository: PgRoleRepository;
  private authService: AuthService;

  constructor(
    userRepository: PgUserRepository,
    agencyRepository: PgAgencyRepository,
    roleRepository: PgRoleRepository,
    authService: AuthService
  ) {
    this.userRepository = userRepository;
    this.agencyRepository = agencyRepository;
    this.roleRepository = roleRepository;
    this.authService = authService;
  }

  async execute(scope: Scope, userData: CreateUserData) {
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw Object.assign(new Error('El email ya está registrado'), { statusCode: 409 });
    }

    const role = await this.roleRepository.findById(userData.roleId);
    if (!role) {
      throw Object.assign(new Error('Rol inválido'), { statusCode: 400 });
    }

    // Solo SUPER_ADMIN puede crear usuarios con roles SUPER_ADMIN o COMPANY_ADMIN
    if (scope.companyId) {
      const rolesRestringidos = ['SUPER_ADMIN', 'COMPANY_ADMIN'];
      if (rolesRestringidos.includes(role.name)) {
        throw Object.assign(new Error('No se puede asignar un rol con mayor jerarquía'), { statusCode: 403 });
      }
    }

    const agency = await this.agencyRepository.findById(userData.agencyId);
    if (!agency) {
      throw Object.assign(new Error('Agencia inválida'), { statusCode: 400 });
    }

    if (scope.companyId && agency.companyId !== scope.companyId) {
      throw Object.assign(new Error('No puedes crear un usuario en una agencia fuera de tu compañía'), { statusCode: 403 });
    }

    if (scope.agencyId && userData.agencyId !== scope.agencyId) {
      throw Object.assign(new Error('No puedes crear un usuario en otra agencia'), { statusCode: 403 });
    }

    const passwordHash = await this.authService.hashPassword(userData.password);

    const user = await this.userRepository.create({
      email: userData.email,
      passwordHash,
      firstName: userData.firstName,
      lastName: userData.lastName,
      roleId: userData.roleId,
      agencyId: userData.agencyId,
    });

    return user.toSafeObject();
  }
}

export default CreateUserUseCase;