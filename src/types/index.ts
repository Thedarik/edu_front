export interface Topic {
  id: number;
  title: string;
  description: string;
  url: string;
  content: string;
}

export interface TopicInput {
  title: string;
  description: string;
  url: string;
  content: string;
}

export interface TestItem {
  id: number;
  topic_id: number;
  question_number: number;
  question: string;
  options: string[];
  correct_option: "A" | "B" | "C" | "D";
}

export interface TestInput {
  question_number: number;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
}

export interface DashboardStats {
  topics: number;
  tests: number;
}
