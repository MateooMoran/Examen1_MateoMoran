import { IPlanRepository } from '../../domain/repositories/IPlanRepository';
import { Plan } from '../../domain/entities/Plan';
import { SupabasePlanDataSource } from '../datasources/SupabasePlanDataSource';

export class PlanRepository implements IPlanRepository {
  constructor(private dataSource: SupabasePlanDataSource) {}

  async getActivePlans(): Promise<Plan[]> {
    return await this.dataSource.getActivePlans();
  }

  async getPlanById(id: string): Promise<Plan> {
    return await this.dataSource.getPlanById(id);
  }

  async getAllPlans(): Promise<Plan[]> {
    return await this.dataSource.getAllPlans();
  }

  async createPlan(plan: Omit<Plan, 'id' | 'created_at' | 'updated_at'>): Promise<Plan> {
    return await this.dataSource.createPlan(plan);
  }

  async updatePlan(id: string, data: Partial<Plan>): Promise<Plan> {
    return await this.dataSource.updatePlan(id, data);
  }

  async deletePlan(id: string): Promise<void> {
    await this.dataSource.deletePlan(id);
  }

  subscribeToPlans(callback: (plans: Plan[]) => void): () => void {
    return this.dataSource.subscribeToPlans(callback);
  }
}
