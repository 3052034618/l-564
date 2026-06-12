import { create } from 'zustand';
import type { Booking, BookingStatus, CreateBookingRequest, PaymentInfo } from '@/types/booking';
import { mockBookings, mockPayments } from '@/data/bookings';
import { addHours } from '@/utils/time';
import { calculatePrice } from '@/utils/price';
import { useSeatStore } from './useSeatStore';

interface BookingState {
  bookings: Booking[];
  payments: PaymentInfo[];
  selectedBookingId: string | null;
  loading: boolean;
  
  getBookingsByStatus: (status: BookingStatus) => Booking[];
  getBookingById: (id: string) => Booking | undefined;
  getActiveBookings: () => Booking[];
  createBooking: (request: CreateBookingRequest, userId: string, membershipLevel: string) => Promise<Booking | null>;
  cancelBooking: (bookingId: string) => Promise<boolean>;
  checkIn: (bookingId: string) => Promise<boolean>;
  checkOut: (bookingId: string) => Promise<boolean>;
  renewBooking: (bookingId: string, hours: number) => Promise<boolean>;
  processPayment: (bookingId: string, method: 'wechat' | 'alipay' | 'balance') => Promise<boolean>;
  fetchBookings: (userId: string) => Promise<void>;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  bookings: mockBookings,
  payments: mockPayments,
  selectedBookingId: null,
  loading: false,

  getBookingsByStatus: (status: BookingStatus) => {
    return get().bookings.filter(b => b.status === status);
  },

  getBookingById: (id: string) => {
    return get().bookings.find(b => b.id === id);
  },

  getActiveBookings: () => {
    return get().bookings.filter(b => 
      ['confirmed', 'paid', 'checked_in'].includes(b.status)
    );
  },

  createBooking: async (request, userId, membershipLevel) => {
    set({ loading: true });
    try {
      const seatStore = useSeatStore.getState();
      const seat = seatStore.getSeatById(request.seatId);
      const zone = seatStore.zones.find(z => z.id === seat?.zoneId);
      const floor = seatStore.floors.find(f => f.id === seat?.floorId);
      
      if (!seat || seat.status !== 'available') {
        console.error('[BookingStore] Seat not available:', request.seatId);
        return null;
      }

      const endTime = addHours(request.startTime, request.duration);
      const totalPrice = calculatePrice(
        seat.pricePerHour,
        request.duration,
        membershipLevel as any
      );

      const newBooking: Booking = {
        id: `booking-${Date.now()}`,
        userId,
        seatId: request.seatId,
        seatNumber: seat.seatNumber,
        zoneName: zone?.name || '',
        floorName: floor?.name || '',
        date: request.date,
        startTime: request.startTime,
        endTime,
        duration: request.duration,
        totalPrice,
        status: 'confirmed',
        paidAmount: 0,
        createdAt: new Date().toISOString(),
        qrCode: `QR-BOOKING-${Date.now()}`,
        isAutoRenew: false
      };

      set(state => ({ bookings: [newBooking, ...state.bookings] }));
      seatStore.updateSeatStatus(request.seatId, 'booked');
      
      console.log('[BookingStore] Booking created:', newBooking.id);
      return newBooking;
    } catch (error) {
      console.error('[BookingStore] Failed to create booking:', error);
      return null;
    } finally {
      set({ loading: false });
    }
  },

  cancelBooking: async (bookingId: string) => {
    try {
      const booking = get().getBookingById(bookingId);
      if (!booking || booking.status === 'checked_in' || booking.status === 'completed') {
        console.error('[BookingStore] Cannot cancel booking:', bookingId);
        return false;
      }

      set(state => ({
        bookings: state.bookings.map(b =>
          b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
        )
      }));

      const seatStore = useSeatStore.getState();
      seatStore.updateSeatStatus(booking.seatId, 'available');

      console.log('[BookingStore] Booking cancelled:', bookingId);
      return true;
    } catch (error) {
      console.error('[BookingStore] Failed to cancel booking:', error);
      return false;
    }
  },

  checkIn: async (bookingId: string) => {
    try {
      const now = new Date();
      const checkInTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      set(state => ({
        bookings: state.bookings.map(b =>
          b.id === bookingId
            ? { ...b, status: 'checked_in' as const, checkInTime }
            : b
        )
      }));

      console.log('[BookingStore] Checked in:', bookingId, checkInTime);
      return true;
    } catch (error) {
      console.error('[BookingStore] Failed to check in:', error);
      return false;
    }
  },

  checkOut: async (bookingId: string) => {
    try {
      const now = new Date();
      const checkOutTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const booking = get().getBookingById(bookingId);
      if (!booking) return false;

      set(state => ({
        bookings: state.bookings.map(b =>
          b.id === bookingId
            ? { ...b, status: 'completed' as const, checkOutTime }
            : b
        )
      }));

      const seatStore = useSeatStore.getState();
      seatStore.updateSeatStatus(booking.seatId, 'available');

      console.log('[BookingStore] Checked out:', bookingId, checkOutTime);
      return true;
    } catch (error) {
      console.error('[BookingStore] Failed to check out:', error);
      return false;
    }
  },

  renewBooking: async (bookingId: string, hours: number) => {
    try {
      set(state => ({
        bookings: state.bookings.map(b => {
          if (b.id === bookingId) {
            const newEndTime = addHours(b.endTime, hours);
            return {
              ...b,
              endTime: newEndTime,
              duration: b.duration + hours,
              totalPrice: b.totalPrice + (b.totalPrice / b.duration) * hours
            };
          }
          return b;
        })
      }));

      console.log('[BookingStore] Booking renewed:', bookingId, '+', hours, 'h');
      return true;
    } catch (error) {
      console.error('[BookingStore] Failed to renew booking:', error);
      return false;
    }
  },

  processPayment: async (bookingId: string, method) => {
    try {
      const booking = get().getBookingById(bookingId);
      if (!booking) return false;

      const payment: PaymentInfo = {
        id: `pay-${Date.now()}`,
        bookingId,
        amount: booking.totalPrice,
        paymentMethod: method,
        status: 'success',
        paidAt: new Date().toISOString()
      };

      set(state => ({
        payments: [payment, ...state.payments],
        bookings: state.bookings.map(b =>
          b.id === bookingId
            ? { ...b, status: 'paid' as const, paidAmount: b.totalPrice }
            : b
        )
      }));

      console.log('[BookingStore] Payment processed:', payment.id, method);
      return true;
    } catch (error) {
      console.error('[BookingStore] Failed to process payment:', error);
      return false;
    }
  },

  fetchBookings: async (userId: string) => {
    set({ loading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      console.log('[BookingStore] Bookings fetched for user:', userId);
    } catch (error) {
      console.error('[BookingStore] Failed to fetch bookings:', error);
    } finally {
      set({ loading: false });
    }
  }
}));
