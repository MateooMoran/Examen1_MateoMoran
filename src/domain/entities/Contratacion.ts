import { ContratacionStatus } from '../../config/constants';

export interface Contratacion {
  id: string;
  cliente_id: string;
  asesor_id: string;
  plan_id: string;
  estado: ContratacionStatus;
  numero_linea?: string;
  fecha_inicio: string;
  fecha_fin?: string;
  notas?: string;
  created_at: string;
  updated_at: string;
}
