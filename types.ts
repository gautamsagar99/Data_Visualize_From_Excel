export interface DataRow {
  [key: string]: string | number | boolean | null;
}

export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  uniqueValues?: number;
}

export interface DataSet {
  fileName: string;
  columns: string[];
  data: DataRow[];
  columnInfo: ColumnInfo[];
}

export enum ChartType {
  BAR = 'bar',
  LINE = 'line',
  AREA = 'area',
  PIE = 'pie',
  SCATTER = 'scatter'
}

export interface ChartConfig {
  id: string;
  title: string;
  description: string;
  type: ChartType;
  xAxisKey: string;
  yAxisKey: string; // For pie/scatter, this might be value
  color?: string;
}

export interface KeyMetric {
  label: string;
  value: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

export interface AnalysisResult {
  summary: string;
  keyMetrics: KeyMetric[];
  insights: string[];
  charts: ChartConfig[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  isAction?: boolean;
  timestamp: number;
}

export interface AIQueryResponse {
  type: 'explanation' | 'modification';
  content: string; // The text answer OR the success message
  code?: string; // The JS condition string if type is modification
  actionType?: 'filter'; // Currently supporting filtering/cleaning
}