import { User } from '../entities/User';
import { IAuthRepository } from '../repositories/IAuthRepository';

export class LoginUseCase {
  constructor(private repository: IAuthRepository) {}

  async execute(email: string, password: string): Promise<User> {
    if (!email || !password) {
      throw new Error('Email y contraseña son requeridos');
    }

    return await this.repository.login(email, password);
  }
}
