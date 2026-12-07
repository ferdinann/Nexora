export type ServiceId = 'web-dev' | 'data-entry' | 'data-bi' | 'data-labeling' | 'ai-automation';

export interface ServiceItem {
  id: ServiceId;
  code: string;
  title: string;
  tagline: string;
  description: string;
  iconName: 'Globe' | 'BarChart3' | 'Cpu' | 'FileSpreadsheet' | 'Tag';
  highlights: string[];
  deliverablesSummary: string;
  startingPrice: string;
  category: 'web' | 'data' | 'ai';
}

export interface Advantage {
  id: string;
  title: string;
  description: string;
  stat: string;
  statLabel: string;
}

export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
  timeline: string;
}

export interface ServiceSelection {
  serviceId: ServiceId | 'all';
  note?: string;
  seq: number;
}
