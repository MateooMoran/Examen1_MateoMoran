import { Plan } from '../entities/Plan';

export interface IPlanRepository {
  getActivePlans(): Promise<Plan[]>;
  getPlanById(id: string): Promise<Plan>;
  getAllPlans(): Promise<Plan[]>;
  createPlan(plan: Omit<Plan, 'id' | 'created_at' | 'updated_at'>): Promise<Plan>;
  updatePlan(id: string, data: Partial<Plan>): Promise<Plan>;
  deletePlan(id: string): Promise<void>;
  subscribeToPlans(callback: (plans: Plan[]) => void): () => void;
}
