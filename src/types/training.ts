export interface Training {
    title: string;
    description: string;
    scoringRules: string;
    tasks: Task[];
  }

export interface Task {
    id: string;
    text: string;
    expectedAnswer: string;
    weight: number;
}