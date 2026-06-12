import type { MembershipBenefit, UserMembership, MembershipLevel } from '@/types/membership';

export const mockMembershipBenefits: MembershipBenefit[] = [
  {
    id: 'benefit-normal',
    level: 'normal',
    name: '普通会员',
    description: '基础权益，享受预订服务',
    freeLockerHoursPerMonth: 0,
    hasPriorityBooking: false,
    discountRate: 0,
    upgradeRequiredHours: 0,
    upgradeRequiredSignInRate: 0
  },
  {
    id: 'benefit-silver',
    level: 'silver',
    name: '银卡会员',
    description: '进阶权益，享受更多优惠',
    freeLockerHoursPerMonth: 10,
    hasPriorityBooking: false,
    discountRate: 0.1,
    upgradeRequiredHours: 50,
    upgradeRequiredSignInRate: 70
  },
  {
    id: 'benefit-gold',
    level: 'gold',
    name: '金卡会员',
    description: '尊享权益，最高等级特权',
    freeLockerHoursPerMonth: 30,
    hasPriorityBooking: true,
    discountRate: 0.2,
    upgradeRequiredHours: 150,
    upgradeRequiredSignInRate: 85
  }
];

export const mockUserMembership: UserMembership = {
  userId: 'user-1',
  level: 'gold',
  currentHours: 256.5,
  currentSignInRate: 92,
  nextLevel: null,
  benefits: [
    '免费临时寄存30小时/月',
    '优先预约黄金座位',
    '预订享8折优惠',
    '专属客服支持',
    '生日当月双倍积分'
  ],
  joinDate: '2026-01-15'
};

export const getMembershipColor = (level: MembershipLevel): string => {
  const colors: Record<MembershipLevel, string> = {
    normal: '#86909C',
    silver: '#A0AEC0',
    gold: '#FAAD14'
  };
  return colors[level];
};

export const getMembershipName = (level: MembershipLevel): string => {
  const names: Record<MembershipLevel, string> = {
    normal: '普通会员',
    silver: '银卡会员',
    gold: '金卡会员'
  };
  return names[level];
};
