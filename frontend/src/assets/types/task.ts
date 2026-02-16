export type TaskType = 'normalization' | 'optimization' | 'attribute_normalization';
export type TaskStatus = 'in-work' | 'paused' | 'completed';

export interface Task {
  id: string;
  name: string;
  type: TaskType;
  dataSourceId: string;
  tables: string[];
  status: TaskStatus;
  createdAt: string; 
  documentName?: string;
}

export interface TaskFormData {
  name: string;
  type: TaskType;
  dataSourceId: string;
  tables: string[];
  document?: File | null;
}