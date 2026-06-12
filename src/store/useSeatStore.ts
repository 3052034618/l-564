import { create } from 'zustand';
import type { Floor, Zone, Seat, HeatMapData, RecommendedSlot, SeatStatus } from '@/types/seat';
import { mockFloors, mockZones, mockSeats, mockHeatMapData, mockRecommendedSlots } from '@/data/seats';

interface SeatState {
  floors: Floor[];
  zones: Zone[];
  seats: Seat[];
  heatMapData: HeatMapData[];
  recommendedSlots: RecommendedSlot[];
  selectedFloorId: string;
  selectedZoneId: string | null;
  selectedDate: string;
  selectedStartTime: string;
  selectedDuration: number;
  loading: boolean;
  
  setSelectedFloor: (floorId: string) => void;
  setSelectedZone: (zoneId: string | null) => void;
  setSelectedDate: (date: string) => void;
  setSelectedStartTime: (time: string) => void;
  setSelectedDuration: (duration: number) => void;
  getSeatsByZone: (zoneId: string) => Seat[];
  getZonesByFloor: (floorId: string) => Zone[];
  getSeatById: (seatId: string) => Seat | undefined;
  updateSeatStatus: (seatId: string, status: SeatStatus) => void;
  fetchSeats: () => Promise<void>;
}

export const useSeatStore = create<SeatState>((set, get) => ({
  floors: mockFloors,
  zones: mockZones,
  seats: mockSeats,
  heatMapData: mockHeatMapData,
  recommendedSlots: mockRecommendedSlots,
  selectedFloorId: mockFloors[0]?.id || '',
  selectedZoneId: null,
  selectedDate: new Date().toISOString().split('T')[0],
  selectedStartTime: '09:00',
  selectedDuration: 2,
  loading: false,

  setSelectedFloor: (floorId: string) => {
    set({ selectedFloorId: floorId, selectedZoneId: null });
    console.log('[SeatStore] Selected floor:', floorId);
  },

  setSelectedZone: (zoneId: string | null) => {
    set({ selectedZoneId: zoneId });
    console.log('[SeatStore] Selected zone:', zoneId);
  },

  setSelectedDate: (date: string) => {
    set({ selectedDate: date });
    console.log('[SeatStore] Selected date:', date);
  },

  setSelectedStartTime: (time: string) => {
    set({ selectedStartTime: time });
    console.log('[SeatStore] Selected start time:', time);
  },

  setSelectedDuration: (duration: number) => {
    set({ selectedDuration: duration });
    console.log('[SeatStore] Selected duration:', duration);
  },

  getSeatsByZone: (zoneId: string) => {
    return get().seats.filter(seat => seat.zoneId === zoneId);
  },

  getZonesByFloor: (floorId: string) => {
    const floor = get().floors.find(f => f.id === floorId);
    return floor?.zones || [];
  },

  getSeatById: (seatId: string) => {
    return get().seats.find(seat => seat.id === seatId);
  },

  updateSeatStatus: (seatId: string, status: SeatStatus) => {
    set(state => ({
      seats: state.seats.map(seat =>
        seat.id === seatId ? { ...seat, status } : seat
      )
    }));
    console.log('[SeatStore] Updated seat status:', seatId, status);
  },

  fetchSeats: async () => {
    set({ loading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      set({ loading: false });
      console.log('[SeatStore] Seats fetched successfully');
    } catch (error) {
      console.error('[SeatStore] Failed to fetch seats:', error);
      set({ loading: false });
    }
  }
}));
