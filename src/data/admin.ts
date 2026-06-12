import type { ZoneUsage, TimeSlotHeat, RevenueData, PricingSuggestion, DashboardStats } from '@/types/admin';

export const mockDashboardStats: DashboardStats = {
  todayRevenue: 3568.5,
  todayBookings: 128,
  averageUsageRate: 72.5,
  newMembers: 8
};

export const mockZoneUsage: ZoneUsage[] = [
  { zoneId: 'zone-1-1', zoneName: '安静学习区', floorName: '1楼', totalSeats: 40, occupiedSeats: 30, usageRate: 75, trend: 'up' },
  { zoneId: 'zone-1-2', zoneName: '讨论交流区', floorName: '1楼', totalSeats: 30, occupiedSeats: 14, usageRate: 47, trend: 'stable' },
  { zoneId: 'zone-2-1', zoneName: 'VIP尊享区', floorName: '2楼', totalSeats: 20, occupiedSeats: 18, usageRate: 90, trend: 'up' },
  { zoneId: 'zone-2-2', zoneName: '景观座位区', floorName: '2楼', totalSeats: 25, occupiedSeats: 15, usageRate: 60, trend: 'down' },
  { zoneId: 'zone-3-1', zoneName: '考研冲刺区', floorName: '3楼', totalSeats: 50, occupiedSeats: 43, usageRate: 86, trend: 'up' },
  { zoneId: 'zone-3-2', zoneName: '舒适休闲区', floorName: '3楼', totalSeats: 35, occupiedSeats: 11, usageRate: 31, trend: 'stable' }
];

export const mockTimeSlotHeat: TimeSlotHeat[] = [];
for (let day = 1; day <= 7; day++) {
  for (let hour = 6; hour <= 23; hour++) {
    let rate = 30;
    if (hour >= 9 && hour <= 12) rate = 75;
    else if (hour >= 14 && hour <= 18) rate = 85;
    else if (hour >= 19 && hour <= 22) rate = 90;
    else if (hour >= 6 && hour < 9) rate = 40;
    else rate = 35;
    
    if (day >= 6) rate = Math.min(100, rate + 10);
    
    mockTimeSlotHeat.push({
      hour,
      usageRate: Math.min(100, rate + Math.floor(Math.random() * 15 - 7)),
      dayOfWeek: day
    });
  }
}

export const mockRevenueData: RevenueData[] = [
  { date: '06-06', amount: 2850, seatRevenue: 2100, lockerRevenue: 350, membershipRevenue: 400 },
  { date: '06-07', amount: 3120, seatRevenue: 2280, lockerRevenue: 420, membershipRevenue: 420 },
  { date: '06-08', amount: 3580, seatRevenue: 2650, lockerRevenue: 480, membershipRevenue: 450 },
  { date: '06-09', amount: 3210, seatRevenue: 2340, lockerRevenue: 390, membershipRevenue: 480 },
  { date: '06-10', amount: 3890, seatRevenue: 2890, lockerRevenue: 520, membershipRevenue: 480 },
  { date: '06-11', amount: 4120, seatRevenue: 3080, lockerRevenue: 560, membershipRevenue: 480 },
  { date: '06-12', amount: 3568.5, seatRevenue: 2680, lockerRevenue: 438.5, membershipRevenue: 450 }
];

export const mockPricingSuggestions: PricingSuggestion[] = [
  {
    id: 'suggestion-1',
    title: '早高峰时段调价建议',
    description: '周一至周五08:00-10:00使用率较低，建议降价促销',
    type: 'off_peak',
    suggestedPrice: 5,
    originalPrice: 8,
    timeSlot: '周一至周五 08:00-10:00',
    expectedImpact: '预计提升该时段使用率20%-30%'
  },
  {
    id: 'suggestion-2',
    title: '周末晚间高峰调价',
    description: '周末19:00-22:00需求旺盛，建议适当提价',
    type: 'peak',
    suggestedPrice: 12,
    originalPrice: 10,
    timeSlot: '周末 19:00-22:00',
    expectedImpact: '预计增加收入15%，同时缓解高峰压力'
  },
  {
    id: 'suggestion-3',
    title: '新会员首单优惠',
    description: '建议推出新会员首次预订半价活动',
    type: 'promotion',
    suggestedPrice: 4,
    originalPrice: 8,
    timeSlot: '不限时段',
    expectedImpact: '预计吸引更多新用户注册，提升转化率'
  },
  {
    id: 'suggestion-4',
    title: 'VIP区包时优惠',
    description: 'VIP区连续预订4小时以上，建议给予8折优惠',
    type: 'promotion',
    suggestedPrice: 12,
    originalPrice: 15,
    timeSlot: '连续4小时以上',
    expectedImpact: '提升VIP区长时段预订比例'
  }
];
