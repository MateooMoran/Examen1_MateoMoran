import { User } from '../entities/User';

export interface IAuthRepository {
  register(email: string, password: string, nombre_completo: string, telefono?: string): Promise<User>;
  login(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
  resetPassword(email: string): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  updateProfile(userId: string, data: Partial<User>): Promise<User>;
}
