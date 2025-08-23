export interface Interview {
  title: string;
  description: string;
  scoringRules: string;
  questions: Question[];
}

interface Question {
    id: string;
    question: string;
    expectedAnswer: string;
    weight: number;
}