export type BookingStatus = 'pending' | 'confirmed' | 'paid' | 'checked_in' | 'completed' | 'cancelled' | 'expired';

export interface Booking {
  id: string;
  userId: string;
  seatId: string;
  seatNumber: string;
  zoneName: string;
  floorName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  totalPrice: number;
  status: BookingStatus;
  paidAmount: number;
  checkInTime?: string;
  checkOutTime?: string;
  createdAt: string;
  qrCode: string;
  isAutoRenew: boolean;
}

export interface CreateBookingRequest {
  seatId: string;
  date: string;
  startTime: string;
  duration: number;
}

export interface PaymentInfo {
  id: string;
  bookingId: string;
  amount: number;
  paymentMethod: 'wechat' | 'alipay' | 'balance';
  status: 'pending' | 'success' | 'failed';
  paidAt?: string;
}
