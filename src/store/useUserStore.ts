import { create } from 'zustand';
import type { User, StudyRecord } from '@/types/user';
import type { Locker, LockerBooking } from '@/types/locker';
import type { UserMembership } from '@/types/membership';
import { mockCurrentUser, mockStudyRecords } from '@/data/users';
import { mockLockers, mockLockerBookings } from '@/data/lockers';
import { mockUserMembership } from '@/data/membership';

interface UserState {
  currentUser: User | null;
  studyRecords: StudyRecord[];
  lockers: Locker[];
  lockerBookings: LockerBooking[];
  membership: UserMembership | null;
  loading: boolean;
  
  login: () => Promise<void>;
  logout: () => void;
  fetchStudyRecords: () => Promise<void>;
  fetchLockers: () => Promise<void>;
  fetchMembership: () => Promise<void>;
  bookLocker: (lockerId: string, duration: number) => Promise<LockerBooking | null>;
  unlockLocker: (bookingId: string) => Promise<boolean>;
  updateBalance: (amount: number) => void;
  addStudyRecord: (record: Omit<StudyRecord, 'id' | 'userId'>) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  currentUser: mockCurrentUser,
  studyRecords: mockStudyRecords,
  lockers: mockLockers,
  lockerBookings: mockLockerBookings,
  membership: mockUserMembership,
  loading: false,

  login: async () => {
    set({ loading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      set({ currentUser: mockCurrentUser });
      console.log('[UserStore] User logged in:', mockCurrentUser.nickname);
    } catch (error) {
      console.error('[UserStore] Login failed:', error);
    } finally {
      set({ loading: false });
    }
  },

  logout: () => {
    set({ currentUser: null });
    console.log('[UserStore] User logged out');
  },

  fetchStudyRecords: async () => {
    set({ loading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      console.log('[UserStore] Study records fetched');
    } catch (error) {
      console.error('[UserStore] Failed to fetch study records:', error);
    } finally {
      set({ loading: false });
    }
  },

  fetchLockers: async () => {
    set({ loading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      console.log('[UserStore] Lockers fetched');
    } catch (error) {
      console.error('[UserStore] Failed to fetch lockers:', error);
    } finally {
      set({ loading: false });
    }
  },

  fetchMembership: async () => {
    set({ loading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      console.log('[UserStore] Membership info fetched');
    } catch (error) {
      console.error('[UserStore] Failed to fetch membership:', error);
    } finally {
      set({ loading: false });
    }
  },

  bookLocker: async (lockerId: string, duration: number) => {
    try {
      const locker = get().lockers.find(l => l.id === lockerId);
      if (!locker || locker.status !== 'available') {
        console.error('[UserStore] Locker not available:', lockerId);
        return null;
      }

      const newBooking: LockerBooking = {
        id: `locker-booking-${Date.now()}`,
        userId: get().currentUser?.id || '',
        lockerId,
        lockerNumber: locker.lockerNumber,
        startTime: new Date().toISOString(),
        duration,
        totalPrice: locker.pricePerHour * duration,
        status: 'active',
        qrCode: `QR-LOCKER-${Date.now()}`
      };

      set(state => ({
        lockerBookings: [newBooking, ...state.lockerBookings],
        lockers: state.lockers.map(l =>
          l.id === lockerId
            ? { ...l, status: 'occupied' as const, currentUserId: get().currentUser?.id, occupiedAt: new Date().toISOString() }
            : l
        )
      }));

      console.log('[UserStore] Locker booked:', newBooking.id);
      return newBooking;
    } catch (error) {
      console.error('[UserStore] Failed to book locker:', error);
      return null;
    }
  },

  unlockLocker: async (bookingId: string) => {
    try {
      const booking = get().lockerBookings.find(b => b.id === bookingId);
      if (!booking || booking.status !== 'active') {
        console.error('[UserStore] Invalid locker booking:', bookingId);
        return false;
      }

      console.log('[UserStore] Locker unlocked:', booking.lockerNumber);
      return true;
    } catch (error) {
      console.error('[UserStore] Failed to unlock locker:', error);
      return false;
    }
  },

  updateBalance: (amount: number) => {
    set(state => ({
      currentUser: state.currentUser
        ? { ...state.currentUser, balance: state.currentUser.balance + amount }
        : null
    }));
    console.log('[UserStore] Balance updated:', amount);
  },

  addStudyRecord: (record) => {
    const userId = get().currentUser?.id;
    if (!userId) return;

    const newRecord: StudyRecord = {
      ...record,
      id: `study-${Date.now()}`,
      userId
    };

    set(state => {
      const newRecords = [newRecord, ...state.studyRecords];
      const totalHours = newRecords.reduce((sum, r) => sum + r.duration, 0);
      const totalCheckInCount = newRecords.length;
      
      const currentUser = state.currentUser;
      if (!currentUser) return { studyRecords: newRecords };

      return {
        studyRecords: newRecords,
        currentUser: {
          ...currentUser,
          totalStudyHours: totalHours,
          totalCheckInCount: totalCheckInCount
        }
      };
    });

    console.log('[UserStore] Study record added:', newRecord.id);
  }
}));
