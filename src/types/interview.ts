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

export interface Candidate {
  fullName: string;
  email: string;
  experience: string;
}

export interface CandidateDB {
  id: string;
  full_name: string;
  email: string;
  experience: string;
  interview_id: string;
  transcript: string | null;
  created_at: string;
}