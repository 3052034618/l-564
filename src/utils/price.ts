import type { MembershipLevel } from '@/types/membership';

export const calculatePrice = (
  basePrice: number,
  duration: number,
  membershipLevel: MembershipLevel = 'normal',
  discount?: number
): number => {
  let price = basePrice * duration;
  
  if (membershipLevel === 'silver') {
    price *= 0.9;
  } else if (membershipLevel === 'gold') {
    price *= 0.8;
  }
  
  if (discount) {
    price *= (1 - discount / 100);
  }
  
  return Math.round(price * 100) / 100;
};

export const formatPrice = (price: number): string => {
  return `¥${price.toFixed(2)}`;
};

export const getPriceColor = (originalPrice: number, discountedPrice: number): string => {
  if (discountedPrice < originalPrice) {
    return '#F53F3F';
  }
  return '#1D2129';
};

export const calculateLateFee = (
  originalPrice: number,
  overdueHours: number
): number => {
  const baseFee = originalPrice * 0.5;
  const hourlyFee = originalPrice * 0.2 * overdueHours;
  return Math.round((baseFee + hourlyFee) * 100) / 100;
};

export const getLockerPrice = (size: 'small' | 'medium' | 'large', hours: number): number => {
  const rate = size === 'large' ? 3 : size === 'medium' ? 2 : 1;
  return rate * hours;
};

export const calculateOverdueFee = (
  originalPrice: number,
  overdueHours: number
): number => {
  const baseFee = originalPrice * 0.3;
  const hourlyFee = originalPrice * 0.15 * overdueHours;
  return Math.round((baseFee + hourlyFee) * 100) / 100;
};
