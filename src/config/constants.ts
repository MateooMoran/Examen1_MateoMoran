export enum UserRole {
  CLIENTE = 'cliente',
  ASESOR_COMERCIAL = 'asesor_comercial',
  ADMIN = 'admin',
  USUARIO_REGISTRADO = 'usuario_registrado',
  USUARIO_INVITADO = 'usuario_invitado',
}

export enum PlanSegment {
  BASICO = 'basico',
  MEDIO = 'medio',
  PREMIUM = 'premium',
}

export enum ContratacionStatus {
  PENDIENTE = 'pendiente',
  ACTIVA = 'activa',
  CANCELADA = 'cancelada',
  FINALIZADA = 'finalizada',
}

export const PLAN_PRICES = {
  SMART_5GB: 15.99,
  PREMIUM_15GB: 29.99,
  ILIMITADO_TOTAL: 45.99,
};

export const IMAGE_CONSTRAINTS = {
  MAX_SIZE_MB: 5,
  ALLOWED_FORMATS: ['image/jpeg', 'image/png'],
} as const;

export const STORAGE_BUCKETS = {
  PROFILE_IMAGES: 'profile-images',
  PLAN_IMAGES: 'planes-imagenes',
} as const;

export const VALIDATION_RULES = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
  PHONE_REGEX: /^[0-9]{10}$/,
  NOMBRE_MIN_LENGTH: 3, 

};
