import { Contratacion } from '../entities/Contratacion';
import { IContratacionRepository } from '../repositories/IContratacionRepository';
import { ContratacionStatus } from '../../config/constants';

export class CreateContratacionUseCase {
  constructor(private repository: IContratacionRepository) {}

  async execute(
    clienteId: string,
    asesorId: string,
    planId: string,
    notas?: string
  ): Promise<Contratacion> {
    if (!clienteId || !asesorId || !planId) {
      throw new Error('Datos incompletos para crear contratación');
    }

    return await this.repository.createContratacion({
      cliente_id: clienteId,
      asesor_id: asesorId,
      plan_id: planId,
      estado: ContratacionStatus.PENDIENTE,
      fecha_inicio: new Date().toISOString(),
      notas,
    });
  }
}
