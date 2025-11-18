import { Plan } from '../entities/Plan';
import { IPlanRepository } from '../repositories/IPlanRepository';

export class GetPlansUseCase {
  constructor(private repository: IPlanRepository) {}

  async executeActive(): Promise<Plan[]> {
    return await this.repository.getActivePlans();
  }

  async executeAll(): Promise<Plan[]> {
    return await this.repository.getAllPlans();
  }

  async executeById(id: string): Promise<Plan> {
    if (!id) throw new Error('ID es requerido');
    return await this.repository.getPlanById(id);
  }

  subscribeToChanges(callback: (plans: Plan[]) => void): () => void {
    return this.repository.subscribeToPlans(callback);
  }
}
