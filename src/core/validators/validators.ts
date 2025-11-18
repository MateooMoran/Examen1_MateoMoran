import { VALIDATION_RULES } from '../../config/constants';

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateEmail = (email: string): boolean => {
  return VALIDATION_RULES.EMAIL_REGEX.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= VALIDATION_RULES.PASSWORD_MIN_LENGTH;
};

export const validateNombre = (nombre: string): boolean => {
  return nombre.trim().length >= VALIDATION_RULES.NOMBRE_MIN_LENGTH;
};

export const validateLoginForm = (email: string, password: string): ValidationResult => {
  const errors: Record<string, string> = {};

  if (!email?.trim()) {
    errors.email = 'El email es requerido';
  } else if (!validateEmail(email)) {
    errors.email = 'Email inválido';
  }

  if (!password) {
    errors.password = 'La contraseña es requerida';
  } else if (!validatePassword(password)) {
    errors.password = `Mínimo ${VALIDATION_RULES.PASSWORD_MIN_LENGTH} caracteres`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateRegisterForm = (
  email: string,
  password: string,
  nombre: string
): ValidationResult => {
  const errors: Record<string, string> = {};

  if (!email?.trim()) {
    errors.email = 'El email es requerido';
  } else if (!validateEmail(email)) {
    errors.email = 'Email inválido';
  }

  if (!password) {
    errors.password = 'La contraseña es requerida';
  } else if (!validatePassword(password)) {
    errors.password = `Mínimo ${VALIDATION_RULES.PASSWORD_MIN_LENGTH} caracteres`;
  }

  if (!nombre?.trim()) {
    errors.nombre = 'El nombre es requerido';
  } else if (!validateNombre(nombre)) {
    errors.nombre = `Mínimo ${VALIDATION_RULES.NOMBRE_MIN_LENGTH} caracteres`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};