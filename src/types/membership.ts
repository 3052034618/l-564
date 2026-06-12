export type MembershipLevel = 'normal' | 'silver' | 'gold';

export interface MembershipBenefit {
  id: string;
  level: MembershipLevel;
  name: string;
  description: string;
  freeLockerHoursPerMonth: number;
  hasPriorityBooking: boolean;
  discountRate: number;
  upgradeRequiredHours: number;
  upgradeRequiredSignInRate: number;
}

export interface UserMembership {
  userId: string;
  level: MembershipLevel;
  currentHours: number;
  currentSignInRate: number;
  nextLevel: {
    level: MembershipLevel;
    requiredHours: number;
    requiredSignInRate: number;
    remainingHours: number;
  } | null;
  benefits: string[];
  joinDate: string;
}
