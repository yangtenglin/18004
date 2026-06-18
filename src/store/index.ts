import { create } from 'zustand';
import { api } from '../services/api.js';
import type {
  Vehicle,
  Location,
  Schedule,
  InventoryItem,
  SalesRecord,
  DashboardStats,
  ConflictResult,
  PurchaseSuggestion,
  TimeSlot
} from '../../shared/types.js';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning';
}

interface AppState {
  vehicles: Vehicle[];
  locations: Location[];
  schedules: Schedule[];
  inventory: InventoryItem[];
  sales: SalesRecord[];
  dashboardStats: DashboardStats | null;
  purchaseSuggestions: PurchaseSuggestion[];
  loading: boolean;
  error: string | null;
  toasts: Toast[];
  selectedVehicle: Vehicle | null;
  selectedLocation: Location | null;

  fetchAllData: () => Promise<void>;
  fetchVehicles: () => Promise<void>;
  fetchLocations: () => Promise<void>;
  fetchSchedules: (params?: { startDate?: string; endDate?: string }) => Promise<void>;
  fetchInventory: () => Promise<void>;
  fetchSales: () => Promise<void>;
  fetchMenu: () => Promise<void>;
  fetchDashboardStats: () => Promise<void>;
  fetchInventoryForecast: (weekStart?: string) => Promise<void>;
  generateForecast: (weekStart: string) => Promise<{ items: InventoryItem[]; suggestions: PurchaseSuggestion[] }>;

  createVehicle: (data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Vehicle>;
  updateVehicle: (id: string, data: Partial<Vehicle>) => Promise<Vehicle>;
  deleteVehicle: (id: string) => Promise<boolean>;

  createLocation: (data: Omit<Location, 'id'>) => Promise<Location>;
  updateLocation: (id: string, data: Partial<Location>) => Promise<Location>;
  deleteLocation: (id: string) => Promise<boolean>;

  checkConflict: (data: { vehicleId: string; locationId: string; date: string; timeSlot: TimeSlot; excludeScheduleId?: string }) => Promise<ConflictResult>;
  createSchedule: (data: Omit<Schedule, 'id' | 'createdAt'>) => Promise<Schedule | ConflictResult>;
  updateSchedule: (id: string, data: Partial<Schedule>) => Promise<Schedule | ConflictResult>;
  deleteSchedule: (id: string) => Promise<boolean>;

  updateInventory: (id: string, data: Partial<InventoryItem>) => Promise<InventoryItem>;

  setSelectedVehicle: (vehicle: Vehicle | null) => void;
  setSelectedLocation: (location: Location | null) => void;

  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: string) => void;
  setError: (error: string | null) => void;
}

export const useStore = create<AppState>((set, get) => ({
  vehicles: [],
  locations: [],
  schedules: [],
  inventory: [],
  sales: [],
  dashboardStats: null,
  purchaseSuggestions: [],
  loading: false,
  error: null,
  toasts: [],
  selectedVehicle: null,
  selectedLocation: null,

  fetchAllData: async () => {
    set({ loading: true, error: null });
    try {
      const [vehicles, locations, schedules, inventory, stats, forecast] = await Promise.all([
        api.vehicles.getAll(),
        api.locations.getAll(),
        api.schedules.getAll(),
        api.inventory.getAll(),
        api.dashboard.getStats(),
        api.inventory.getForecast(),
      ]);
      set({
        vehicles,
        locations,
        schedules,
        inventory,
        dashboardStats: stats,
        purchaseSuggestions: forecast.suggestions,
        loading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载数据失败';
      set({ error: message, loading: false });
      get().addToast(message, 'error');
    }
  },

  fetchVehicles: async () => {
    try {
      const vehicles = await api.vehicles.getAll();
      set({ vehicles });
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载车辆失败';
      get().addToast(message, 'error');
    }
  },

  fetchLocations: async () => {
    try {
      const locations = await api.locations.getAll();
      set({ locations });
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载停靠点失败';
      get().addToast(message, 'error');
    }
  },

  fetchSchedules: async (params) => {
    try {
      const schedules = await api.schedules.getAll(params);
      set({ schedules });
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载排班失败';
      get().addToast(message, 'error');
    }
  },

  fetchInventory: async () => {
    try {
      const inventory = await api.inventory.getAll();
      set({ inventory });
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载库存失败';
      get().addToast(message, 'error');
    }
  },

  fetchSales: async () => {
    try {
      const sales = await api.sales.getAll();
      set({ sales });
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载销售数据失败';
      get().addToast(message, 'error');
    }
  },

  fetchMenu: async () => {
    try {
      await api.inventory.getAll();
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载菜单失败';
      get().addToast(message, 'error');
    }
  },

  generateForecast: async (weekStart) => {
    return api.inventory.getForecast(weekStart);
  },

  fetchDashboardStats: async () => {
    try {
      const stats = await api.dashboard.getStats();
      set({ dashboardStats: stats });
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载统计数据失败';
      get().addToast(message, 'error');
    }
  },

  fetchInventoryForecast: async (weekStart) => {
    try {
      const forecast = await api.inventory.getForecast(weekStart);
      set({ inventory: forecast.items, purchaseSuggestions: forecast.suggestions });
    } catch (error) {
      const message = error instanceof Error ? error.message : '加载库存预估失败';
      get().addToast(message, 'error');
    }
  },

  createVehicle: async (data) => {
    try {
      const vehicle = await api.vehicles.create(data);
      set(state => ({ vehicles: [...state.vehicles, vehicle] }));
      get().addToast('车辆创建成功', 'success');
      return vehicle;
    } catch (error) {
      const message = error instanceof Error ? error.message : '创建车辆失败';
      get().addToast(message, 'error');
      throw error;
    }
  },

  updateVehicle: async (id, data) => {
    try {
      const vehicle = await api.vehicles.update(id, data);
      set(state => ({
        vehicles: state.vehicles.map(v => v.id === id ? vehicle : v)
      }));
      get().addToast('车辆更新成功', 'success');
      return vehicle;
    } catch (error) {
      const message = error instanceof Error ? error.message : '更新车辆失败';
      get().addToast(message, 'error');
      throw error;
    }
  },

  deleteVehicle: async (id) => {
    try {
      await api.vehicles.delete(id);
      set(state => ({
        vehicles: state.vehicles.filter(v => v.id !== id)
      }));
      get().addToast('车辆删除成功', 'success');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '删除车辆失败';
      get().addToast(message, 'error');
      return false;
    }
  },

  createLocation: async (data) => {
    try {
      const location = await api.locations.create(data);
      set(state => ({ locations: [...state.locations, location] }));
      get().addToast('停靠点创建成功', 'success');
      return location;
    } catch (error) {
      const message = error instanceof Error ? error.message : '创建停靠点失败';
      get().addToast(message, 'error');
      throw error;
    }
  },

  updateLocation: async (id, data) => {
    try {
      const location = await api.locations.update(id, data);
      set(state => ({
        locations: state.locations.map(l => l.id === id ? location : l)
      }));
      get().addToast('停靠点更新成功', 'success');
      return location;
    } catch (error) {
      const message = error instanceof Error ? error.message : '更新停靠点失败';
      get().addToast(message, 'error');
      throw error;
    }
  },

  deleteLocation: async (id) => {
    try {
      await api.locations.delete(id);
      set(state => ({
        locations: state.locations.filter(l => l.id !== id)
      }));
      get().addToast('停靠点删除成功', 'success');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '删除停靠点失败';
      get().addToast(message, 'error');
      return false;
    }
  },

  checkConflict: async (data) => {
    return api.schedules.checkConflict(data);
  },

  createSchedule: async (data) => {
    try {
      const result = await api.schedules.create(data);
      if ('hasConflict' in result && (result as unknown as ConflictResult).hasConflict) {
        get().addToast((result as unknown as ConflictResult).message, 'warning');
        return result;
      }
      const schedule = result as Schedule;
      set(state => ({ schedules: [...state.schedules, schedule] }));
      get().addToast('排班创建成功', 'success');
      return schedule;
    } catch (error) {
      const message = error instanceof Error ? error.message : '创建排班失败';
      get().addToast(message, 'error');
      return { hasConflict: true, type: 'time', message } as ConflictResult;
    }
  },

  updateSchedule: async (id, data) => {
    try {
      const result = await api.schedules.update(id, data);
      if ('hasConflict' in result && (result as unknown as ConflictResult).hasConflict) {
        get().addToast((result as unknown as ConflictResult).message, 'warning');
        return result;
      }
      const schedule = result as Schedule;
      set(state => ({
        schedules: state.schedules.map(s => s.id === id ? schedule : s)
      }));
      get().addToast('排班更新成功', 'success');
      return schedule;
    } catch (error) {
      const message = error instanceof Error ? error.message : '更新排班失败';
      get().addToast(message, 'error');
      return { hasConflict: true, type: 'time', message } as ConflictResult;
    }
  },

  deleteSchedule: async (id) => {
    try {
      await api.schedules.delete(id);
      set(state => ({
        schedules: state.schedules.map(s =>
          s.id === id ? { ...s, status: 'cancelled' } : s
        )
      }));
      get().addToast('排班已取消', 'success');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : '取消排班失败';
      get().addToast(message, 'error');
      return false;
    }
  },

  updateInventory: async (id, data) => {
    try {
      const item = await api.inventory.update(id, data);
      set(state => ({
        inventory: state.inventory.map(i => i.id === id ? item : i)
      }));
      get().addToast('库存更新成功', 'success');
      return item;
    } catch (error) {
      const message = error instanceof Error ? error.message : '更新库存失败';
      get().addToast(message, 'error');
      throw error;
    }
  },

  setSelectedVehicle: (vehicle) => set({ selectedVehicle: vehicle }),
  setSelectedLocation: (location) => set({ selectedLocation: location }),

  addToast: (message, type) => {
    const id = Date.now().toString();
    set(state => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 3000);
  },

  removeToast: (id) => {
    set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }));
  },

  setError: (error) => set({ error }),
}));
