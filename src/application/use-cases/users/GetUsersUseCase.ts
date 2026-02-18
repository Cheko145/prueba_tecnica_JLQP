import PgUserRepository from '../../../infrastructure/repositories/UserRepository';
import { Scope } from '../../../types';

interface PaginationOptions {
  page?: number;
  limit?: number;
}

class GetUsersUseCase {
  private userRepository: PgUserRepository;

  constructor(userRepository: PgUserRepository) {
    this.userRepository = userRepository;
  }

  async execute(scope: Scope, { page = 1, limit = 10 }: PaginationOptions) {
    const [users, total] = await Promise.all([
      this.userRepository.findAll(scope, { page, limit }),
      this.userRepository.count(scope),
    ]);

    return {
      data: users.map(user => user.toSafeObject()),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default GetUsersUseCase;