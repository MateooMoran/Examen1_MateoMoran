import { UserRole } from '../../config/constants';

export interface User {
  id: string;
  email: string;
  nombre_completo: string;
  telefono?: string;
  rol: UserRole;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}
