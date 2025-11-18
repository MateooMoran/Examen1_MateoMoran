import { Contratacion } from '../entities/Contratacion';
import { ContratacionStatus } from '../../config/constants';

export interface IContratacionRepository {
  createContratacion(contratacion: Omit<Contratacion, 'id' | 'created_at' | 'updated_at'>): Promise<Contratacion>;
  getContratacionById(id: string): Promise<Contratacion>;
  getContratacionesByCliente(clienteId: string): Promise<Contratacion[]>;
  getContratacionesByAsesor(asesorId: string): Promise<Contratacion[]>;
  updateContratacion(id: string, data: Partial<Contratacion>): Promise<Contratacion>;
  updateStatus(id: string, status: ContratacionStatus): Promise<Contratacion>;
  deleteContratacion(id: string): Promise<void>;
  subscribeToContrataciones(callback: (contrataciones: Contratacion[]) => void): () => void;
}
