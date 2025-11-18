import { User } from '../entities/User';
import { IAuthRepository } from '../repositories/IAuthRepository';

export class RegisterUseCase {
  constructor(private repository: IAuthRepository) {}

  async execute(
    email: string,
    password: string,
    nombre_completo: string,
    telefono?: string
  ): Promise<User> {
    this.validateEmail(email);
    this.validatePassword(password);
    this.validateNombre(nombre_completo);

    return await this.repository.register(email, password, nombre_completo, telefono);
  }

  private validateEmail(email: string): void {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Email inválido');
    }
  }

  private validatePassword(password: string): void {
    if (password.length < 6) {
      throw new Error('La contraseña debe tener al menos 6 caracteres');
    }
  }

  private validateNombre(nombre: string): void {
    if (nombre.trim().length < 3) {
      throw new Error('El nombre debe tener al menos 3 caracteres');
    }
  }
}
