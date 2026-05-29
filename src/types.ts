export type Dialect = 'bangla' | 'chakma' | 'marma' | 'garo';

export interface Student {
  id: string;
  name: string;
  stars: number;
  completedLessons: string[]; // lesson ids
  quizScores: Record<string, number>; // lessonId -> percentage
}

export interface NCTBChapter {
  id: string;
  class: string;
  subject: 'math' | 'science' | 'bengali' | 'english';
  titleBn: string;
  titleEn: string;
  lessons: NCTBLesson[];
}

export interface NCTBLesson {
  id: string;
  title: string;
  content: string; // Plain offline rich text in Bangla
  audioPrompt: string; // Voice tutor speaking content representation
  quiz: {
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
}

export interface ScanSample {
  id: string;
  label: string;
  type: 'diagram' | 'text' | 'formula';
  imageUrl: string;
  defaultExplanation: string;
}

export interface StuckStudentReport {
  studentName: string;
  subject: string;
  chapter: string;
  lastAttemptDate: string;
  status: 'critical' | 'warning' | 'completed';
  issuesCount: number;
}
