
export enum HealthStatus {
  HEALTHY = 'Healthy',
  DISEASED = 'Diseased',
  RECOVERING = 'Recovering',
  UNKNOWN = 'Unknown'
}

export interface CareTask {
  id: string;
  type: 'watering' | 'fertilizing' | 'pruning' | 'repotting';
  date: string;
  isCompleted: boolean;
}

export interface Diagnosis {
  id: string;
  date: string;
  result: string;
  confidence: number;
  treatmentPlan: string[];
}

export interface Plant {
  id: string;
  species: string;
  commonName: string;
  imageUrl: string;
  healthStatus: HealthStatus;
  lastWatered: string;
  nextWatering: string;
  careGuide: {
    watering: string;
    light: string;
    temperature: string;
    soil: string;
  };
  diagnoses: Diagnosis[];
  tasks: CareTask[];
}

export interface CommunityPost {
  id: string;
  author: string;
  title: string;
  content: string;
  likes: number;
  replies: number;
  timestamp: string;
}
