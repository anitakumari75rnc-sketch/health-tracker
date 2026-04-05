export interface HealthMetric {
  id?: number;
  date: string;
  steps: number;
  water: number;
  sleep: number;
}

export const API_URL = '/api';
