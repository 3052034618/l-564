import type { User, StudyRecord } from '@/types/user';

export const mockCurrentUser: User = {
  id: 'user-1',
  nickname: '学习达人',
  avatar: 'https://picsum.photos/id/64/200/200',
  phone: '138****8888',
  role: 'admin',
  membershipLevel: 'gold',
  totalStudyHours: 256.5,
  totalCheckInCount: 78,
  signInRate: 92,
  balance: 128.5,
  currentPoints: 3580,
  studyReport: {
    totalHours: 256.5,
    averageDailyHours: 3.8,
    focusScore: 88,
    weeklyData: [
      { date: '06-06', hours: 4.5 },
      { date: '06-07', hours: 3.2 },
      { date: '06-08', hours: 5.0 },
      { date: '06-09', hours: 2.8 },
      { date: '06-10', hours: 4.0 },
      { date: '06-11', hours: 6.2 },
      { date: '06-12', hours: 3.5 }
    ],
    monthlyData: [
      { date: '01月', hours: 32 },
      { date: '02月', hours: 28 },
      { date: '03月', hours: 45 },
      { date: '04月', hours: 52 },
      { date: '05月', hours: 48 },
      { date: '06月', hours: 51.5 }
    ],
    subjectDistribution: [
      { subject: '编程开发', hours: 86, percentage: 33.5 },
      { subject: '外语学习', hours: 52, percentage: 20.3 },
      { subject: '考研数学', hours: 68, percentage: 26.5 },
      { subject: '专业课程', hours: 35, percentage: 13.6 },
      { subject: '其他', hours: 15.5, percentage: 6.1 }
    ]
  }
};

export const mockStudyRecords: StudyRecord[] = [
  { id: 'record-1', userId: 'user-1', date: '2026-06-12', startTime: '09:00', endTime: '12:00', duration: 3, focusScore: 90, subject: '编程开发', seatId: 'seat-zone-1-1-1' },
  { id: 'record-2', userId: 'user-1', date: '2026-06-11', startTime: '10:00', endTime: '16:12', duration: 6.2, focusScore: 85, subject: '考研数学', seatId: 'seat-zone-3-1-2' },
  { id: 'record-3', userId: 'user-1', date: '2026-06-10', startTime: '14:00', endTime: '18:00', duration: 4, focusScore: 92, subject: '外语学习', seatId: 'seat-zone-2-2-3' },
  { id: 'record-4', userId: 'user-1', date: '2026-06-09', startTime: '08:30', endTime: '11:18', duration: 2.8, focusScore: 87, subject: '专业课程', seatId: 'seat-zone-1-1-5' },
  { id: 'record-5', userId: 'user-1', date: '2026-06-08', startTime: '09:00', endTime: '14:00', duration: 5, focusScore: 91, subject: '编程开发', seatId: 'seat-zone-2-1-8' }
];
