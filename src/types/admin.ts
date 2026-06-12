export interface ZoneUsage {
  zoneId: string;
  zoneName: string;
  floorName: string;
  totalSeats: number;
  occupiedSeats: number;
  usageRate: number;
  trend: 'up' | 'down' | 'stable';
}

export interface TimeSlotHeat {
  hour: number;
  usageRate: number;
  dayOfWeek: number;
}

export interface RevenueData {
  date: string;
  amount: number;
  seatRevenue: number;
  lockerRevenue: number;
  membershipRevenue: number;
}

export interface PricingSuggestion {
  id: string;
  title: string;
  description: string;
  type: 'peak' | 'off_peak' | 'promotion';
  suggestedPrice: number;
  originalPrice: number;
  timeSlot: string;
  expectedImpact: string;
}

export interface DashboardStats {
  todayRevenue: number;
  todayBookings: number;
  averageUsageRate: number;
  newMembers: number;
}
