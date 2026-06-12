import { create } from 'zustand';
import type { ZoneUsage, TimeSlotHeat, RevenueData, PricingSuggestion, DashboardStats } from '@/types/admin';
import { mockDashboardStats, mockZoneUsage, mockTimeSlotHeat, mockRevenueData, mockPricingSuggestions } from '@/data/admin';

interface AdminState {
  stats: DashboardStats;
  zoneUsage: ZoneUsage[];
  timeSlotHeat: TimeSlotHeat[];
  revenueData: RevenueData[];
  pricingSuggestions: PricingSuggestion[];
  selectedDateRange: { start: string; end: string };
  selectedDayOfWeek: number;
  revenueRange: 'week' | 'month';
  loading: boolean;
  
  setDateRange: (start: string, end: string) => void;
  setDayOfWeek: (day: number) => void;
  setRevenueRange: (range: 'week' | 'month') => void;
  getHeatMapByDay: (dayOfWeek: number) => TimeSlotHeat[];
  getRevenueByDateRange: (start: string, end: string) => RevenueData[];
  getRevenueByDays: (days: number) => RevenueData[];
  applyPricingSuggestion: (suggestionId: string) => Promise<boolean>;
  fetchDashboardData: () => Promise<void>;
}

export const useAdminStore = create<AdminState>((set, get) => ({
  stats: mockDashboardStats,
  zoneUsage: mockZoneUsage,
  timeSlotHeat: mockTimeSlotHeat,
  revenueData: mockRevenueData,
  pricingSuggestions: mockPricingSuggestions,
  selectedDateRange: {
    start: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  },
  selectedDayOfWeek: new Date().getDay() || 7,
  revenueRange: 'week',
  loading: false,

  setDateRange: (start: string, end: string) => {
    set({ selectedDateRange: { start, end } });
    console.log('[AdminStore] Date range set:', start, '-', end);
  },

  setDayOfWeek: (day: number) => {
    set({ selectedDayOfWeek: day });
    console.log('[AdminStore] Day of week set:', day);
  },

  setRevenueRange: (range: 'week' | 'month') => {
    set({ revenueRange: range });
    console.log('[AdminStore] Revenue range set:', range);
  },

  getHeatMapByDay: (dayOfWeek: number) => {
    return get().timeSlotHeat.filter(h => h.dayOfWeek === dayOfWeek);
  },

  getRevenueByDateRange: (start: string, end: string) => {
    return get().revenueData.filter(r => r.date >= start && r.date <= end);
  },

  getRevenueByDays: (days: number) => {
    const allData = get().revenueData;
    return allData.slice(-days);
  },

  applyPricingSuggestion: async (suggestionId: string) => {
    try {
      set(state => ({
        pricingSuggestions: state.pricingSuggestions.filter(s => s.id !== suggestionId)
      }));
      console.log('[AdminStore] Pricing suggestion applied:', suggestionId);
      return true;
    } catch (error) {
      console.error('[AdminStore] Failed to apply pricing suggestion:', error);
      return false;
    }
  },

  fetchDashboardData: async () => {
    set({ loading: true });
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('[AdminStore] Dashboard data fetched');
    } catch (error) {
      console.error('[AdminStore] Failed to fetch dashboard data:', error);
    } finally {
      set({ loading: false });
    }
  }
}));
