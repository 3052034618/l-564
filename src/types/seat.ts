export type SeatStatus = 'available' | 'occupied' | 'booked' | 'maintenance';

export type SeatType = 'single' | 'double' | 'silent' | 'premium';

export interface Floor {
  id: string;
  name: string;
  floorNumber: number;
  zones: Zone[];
}

export interface Zone {
  id: string;
  name: string;
  floorId: string;
  description: string;
  seatCount: number;
  occupancyRate: number;
}

export interface Seat {
  id: string;
  seatNumber: string;
  zoneId: string;
  floorId: string;
  status: SeatStatus;
  type: SeatType;
  hasPower: boolean;
  hasWindow: boolean;
  pricePerHour: number;
  isPremium: boolean;
  position: {
    row: number;
    col: number;
  };
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  price: number;
}

export interface HeatMapData {
  zoneId: string;
  hour: number;
  occupancyRate: number;
}

export interface RecommendedSlot {
  zoneId: string;
  zoneName: string;
  date: string;
  startTime: string;
  endTime: string;
  availableSeats: number;
  price: number;
  discount?: number;
}
