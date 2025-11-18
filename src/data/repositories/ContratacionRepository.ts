import { IContratacionRepository } from '../../domain/repositories/IContratacionRepository';
import { Contratacion } from '../../domain/entities/Contratacion';
import { ContratacionStatus } from '../../config/constants';
import { SupabaseContratacionDataSource } from '../datasources/SupabaseContratacionDataSource';

export class ContratacionRepository implements IContratacionRepository {
  constructor(private dataSource: SupabaseContratacionDataSource) {}

  async createContratacion(
    contratacion: Omit<Contratacion, 'id' | 'created_at' | 'updated_at'>
  ): Promise<Contratacion> {
    return await this.dataSource.createContratacion(contratacion);
  }

  async getContratacionById(id: string): Promise<Contratacion> {
    return await this.dataSource.getContratacionById(id);
  }

  async getContratacionesByCliente(clienteId: string): Promise<Contratacion[]> {
    return await this.dataSource.getContratacionesByCliente(clienteId);
  }

  async getContratacionesByAsesor(asesorId: string): Promise<Contratacion[]> {
    return await this.dataSource.getContratacionesByAsesor(asesorId);
  }

  async updateContratacion(id: string, data: Partial<Contratacion>): Promise<Contratacion> {
    return await this.dataSource.updateContratacion(id, data);
  }

  async updateStatus(id: string, status: ContratacionStatus): Promise<Contratacion> {
    return await this.dataSource.updateStatus(id, status);
  }

  async deleteContratacion(id: string): Promise<void> {
    await this.dataSource.deleteContratacion(id);
  }

  subscribeToContrataciones(callback: (contrataciones: Contratacion[]) => void): () => void {
    return this.dataSource.subscribeToContrataciones(callback);
  }
}
