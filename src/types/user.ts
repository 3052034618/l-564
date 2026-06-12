export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  nickname: string;
  avatar: string;
  phone: string;
  role: UserRole;
  membershipLevel: 'normal' | 'silver' | 'gold';
  totalStudyHours: number;
  totalCheckInCount: number;
  signInRate: number;
  balance: number;
  currentPoints: number;
  studyReport: StudyReport;
}

export interface StudyReport {
  totalHours: number;
  averageDailyHours: number;
  focusScore: number;
  weeklyData: {
    date: string;
    hours: number;
  }[];
  monthlyData: {
    date: string;
    hours: number;
  }[];
  subjectDistribution: {
    subject: string;
    hours: number;
    percentage: number;
  }[];
}

export interface StudyRecord {
  id: string;
  userId: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  focusScore: number;
  subject?: string;
  seatId: string;
}
