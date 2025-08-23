export interface Interview {
  title: string;
  description: string;
  scoringRules: string;
  questions: Question[];
}

export interface Question {
  id: string;
  question: string;
  expectedAnswer: string;
  weight: number;
}

// Database interfaces (matching the actual database schema)
export interface InterviewDB {
  id: string;
  title: string;
  description: string;
  scoring_rules: string;
}

export interface QuestionDB {
  id: string;
  text: string;
  expected_answer: string;
  weight: number;
}