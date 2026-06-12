import type { MembershipLevel } from '@/types/membership';

export const getMembershipLevel = (totalHours: number, signInRate: number): MembershipLevel => {
  if (totalHours >= 150 && signInRate >= 85) return 'gold';
  if (totalHours >= 50 && signInRate >= 70) return 'silver';
  return 'normal';
};

export const getUpgradeProgress = (
  currentLevel: MembershipLevel,
  currentHours: number,
  currentSignInRate: number
): { level: MembershipLevel; progress: number; requiredHours: number; requiredSignInRate: number } | null => {
  if (currentLevel === 'gold') return null;
  
  if (currentLevel === 'silver') {
    const requiredHours = 150;
    const requiredSignInRate = 85;
    const hoursProgress = Math.min(100, (currentHours / requiredHours) * 100);
    const rateProgress = Math.min(100, (currentSignInRate / requiredSignInRate) * 100);
    return {
      level: 'gold',
      progress: Math.min(hoursProgress, rateProgress),
      requiredHours,
      requiredSignInRate
    };
  }
  
  const requiredHours = 50;
  const requiredSignInRate = 70;
  const hoursProgress = Math.min(100, (currentHours / requiredHours) * 100);
  const rateProgress = Math.min(100, (currentSignInRate / requiredSignInRate) * 100);
  return {
    level: 'silver',
    progress: Math.min(hoursProgress, rateProgress),
    requiredHours,
    requiredSignInRate
  };
};

export const getMembershipIcon = (level: MembershipLevel): string => {
  const icons: Record<MembershipLevel, string> = {
    normal: '👤',
    silver: '🥈',
    gold: '🥇'
  };
  return icons[level];
};

export const getMembershipName = (level: MembershipLevel): string => {
  const names: Record<MembershipLevel, string> = {
    normal: '普通会员',
    silver: '银卡会员',
    gold: '金卡会员'
  };
  return names[level];
};

export const getMembershipColor = (level: MembershipLevel): string => {
  const colors: Record<MembershipLevel, string> = {
    normal: '#86909C',
    silver: '#A0AEC0',
    gold: '#FAAD14'
  };
  return colors[level];
};

export const calculateUpgradeProgress = (
  currentHours: number,
  currentSignInRate: number,
  nextLevel: { requiredHours: number; requiredSignInRate: number } | null
): number => {
  if (!nextLevel) return 100;
  
  const hoursProgress = Math.min(100, (currentHours / nextLevel.requiredHours) * 100);
  const rateProgress = Math.min(100, (currentSignInRate / nextLevel.requiredSignInRate) * 100);
  return Math.min(hoursProgress, rateProgress);
};
