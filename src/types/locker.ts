export type LockerStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';

export type LockerSize = 'small' | 'medium' | 'large';

export interface Locker {
  id: string;
  lockerNumber: string;
  zoneId: string;
  floorId: string;
  size: LockerSize;
  status: LockerStatus;
  pricePerHour: number;
  currentUserId?: string;
  occupiedAt?: string;
  reservedUntil?: string;
}

export interface LockerBooking {
  id: string;
  userId: string;
  lockerId: string;
  lockerNumber: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  totalPrice: number;
  status: 'active' | 'completed' | 'overdue';
  qrCode: string;
}
