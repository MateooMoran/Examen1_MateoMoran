import { IAuthRepository } from '../../domain/repositories/IAuthRepository';
import { User } from '../../domain/entities/User';
import { SupabaseAuthDataSource } from '../datasources/SupabaseAuthDataSource';

export class AuthRepository implements IAuthRepository {
  constructor(private dataSource: SupabaseAuthDataSource) {}

  async register(email: string, password: string, nombre_completo: string, telefono?: string): Promise<User> {
    return await this.dataSource.register(email, password, nombre_completo, telefono);
  }

  async login(email: string, password: string): Promise<User> {
    return await this.dataSource.login(email, password);
  }

  async logout(): Promise<void> {
    await this.dataSource.logout();
  }

  async resetPassword(email: string): Promise<void> {
    await this.dataSource.resetPassword(email);
  }

  async getCurrentUser(): Promise<User | null> {
    return await this.dataSource.getCurrentUser();
  }

  async updateProfile(userId: string, data: Partial<User>): Promise<User> {
    return await this.dataSource.updateProfile(userId, data);
  }
}
