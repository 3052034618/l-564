import type { Locker, LockerBooking } from '@/types/locker';

const generateLockers = (zoneId: string, floorId: string, count: number): Locker[] => {
  const lockers: Locker[] = [];
  const statuses: Locker['status'][] = ['available', 'occupied', 'available', 'reserved', 'available', 'maintenance', 'available', 'occupied'];
  const sizes: Locker['size'][] = ['small', 'medium', 'small', 'large', 'medium', 'small', 'large', 'medium'];
  
  for (let i = 0; i < count; i++) {
    lockers.push({
      id: `locker-${zoneId}-${i + 1}`,
      lockerNumber: `L${floorId.split('-')[1]}-${String(i + 1).padStart(2, '0')}`,
      zoneId,
      floorId,
      size: sizes[i % sizes.length],
      status: statuses[i % statuses.length],
      pricePerHour: sizes[i % sizes.length] === 'large' ? 3 : sizes[i % sizes.length] === 'medium' ? 2 : 1,
      currentUserId: statuses[i % statuses.length] === 'occupied' ? 'user-1' : undefined,
      occupiedAt: statuses[i % statuses.length] === 'occupied' ? '2026-06-12T09:00:00' : undefined,
      reservedUntil: statuses[i % statuses.length] === 'reserved' ? '2026-06-12T18:00:00' : undefined
    });
  }
  return lockers;
};

export const mockLockers: Locker[] = [
  ...generateLockers('zone-1-1', 'floor-1', 20),
  ...generateLockers('zone-2-1', 'floor-2', 15),
  ...generateLockers('zone-3-1', 'floor-3', 25)
];

export const mockLockerBookings: LockerBooking[] = [
  {
    id: 'locker-booking-1',
    userId: 'user-1',
    lockerId: 'locker-zone-1-1-2',
    lockerNumber: 'L1-02',
    startTime: '2026-06-12T09:00:00',
    duration: 8,
    totalPrice: 16,
    status: 'active',
    qrCode: 'QR-LOCKER-1'
  },
  {
    id: 'locker-booking-2',
    userId: 'user-1',
    lockerId: 'locker-zone-2-1-8',
    lockerNumber: 'L2-08',
    startTime: '2026-06-11T10:00:00',
    endTime: '2026-06-11T18:00:00',
    duration: 8,
    totalPrice: 16,
    status: 'completed',
    qrCode: 'QR-LOCKER-2'
  },
  {
    id: 'locker-booking-3',
    userId: 'user-1',
    lockerId: 'locker-zone-3-1-15',
    lockerNumber: 'L3-15',
    startTime: '2026-06-10T08:00:00',
    endTime: '2026-06-11T10:00:00',
    duration: 26,
    totalPrice: 78,
    status: 'overdue',
    qrCode: 'QR-LOCKER-3'
  }
];
