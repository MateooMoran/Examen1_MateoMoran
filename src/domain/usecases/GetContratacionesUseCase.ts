import { Contratacion } from '../entities/Contratacion';
import { IContratacionRepository } from '../repositories/IContratacionRepository';

export class GetContratacionesUseCase {
  constructor(private repository: IContratacionRepository) {}

  async executeByCliente(clienteId: string): Promise<Contratacion[]> {
    if (!clienteId) throw new Error('Cliente ID es requerido');
    return await this.repository.getContratacionesByCliente(clienteId);
  }

  async executeByAsesor(asesorId: string): Promise<Contratacion[]> {
    if (!asesorId) throw new Error('Asesor ID es requerido');
    return await this.repository.getContratacionesByAsesor(asesorId);
  }

  subscribeToChanges(callback: (contrataciones: Contratacion[]) => void): () => void {
    return this.repository.subscribeToContrataciones(callback);
  }
}
