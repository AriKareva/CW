export type DataSourceType = 'Relational' | 'Non-Relational';

export interface DataSource {
  id: string;
  name: string;
  type: DataSourceType;
  database: string;
  host: string;
  port: number;
  username: string;
  password?: string;
}

export interface DataSourceFormData {
  name: string;
  type: DataSourceType;
  database: string;
  host: string;
  port: number;
  username: string;
  password: string;
}