import type {
  Vehicle,
  Location,
  Schedule,
  InventoryItem,
  SalesRecord,
  ConflictResult,
  DashboardStats,
  PurchaseSuggestion,
  WeatherForecast,
  ProfitSimulation,
  TimeSlot
} from '../../shared/types.js';

const API_BASE = '/api';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: '请求失败' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export const api = {
  health: () => request<{ success: boolean; message: string }>('/health'),

  vehicles: {
    getAll: () => request<Vehicle[]>('/vehicles'),
    getById: (id: string) => request<Vehicle>(`/vehicles/${id}`),
    create: (data: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>) =>
      request<Vehicle>('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<Vehicle>) =>
      request<Vehicle>(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ success: boolean }>(`/vehicles/${id}`, { method: 'DELETE' }),
  },

  locations: {
    getAll: () => request<Location[]>('/locations'),
    getById: (id: string) => request<Location>(`/locations/${id}`),
    create: (data: Omit<Location, 'id'>) =>
      request<Location>('/locations', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<Location>) =>
      request<Location>(`/locations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ success: boolean }>(`/locations/${id}`, { method: 'DELETE' }),
  },

  schedules: {
    getAll: (params?: { startDate?: string; endDate?: string }) => {
      const query = params ? new URLSearchParams(params as Record<string, string>).toString() : '';
      return request<Schedule[]>(`/schedules${query ? `?${query}` : ''}`);
    },
    getById: (id: string) => request<Schedule>(`/schedules/${id}`),
    checkConflict: (data: { vehicleId: string; locationId: string; date: string; timeSlot: TimeSlot }) =>
      request<ConflictResult>('/schedules/check-conflict', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    create: (data: Omit<Schedule, 'id' | 'createdAt'>) =>
      request<Schedule>('/schedules', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<Schedule>) =>
      request<Schedule>(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) =>
      request<{ success: boolean; schedule: Schedule }>(`/schedules/${id}`, { method: 'DELETE' }),
  },

  inventory: {
    getAll: () => request<InventoryItem[]>('/inventory'),
    update: (id: string, data: Partial<InventoryItem>) =>
      request<InventoryItem>(`/inventory/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    getForecast: (weekStart?: string) =>
      request<{ items: InventoryItem[]; suggestions: PurchaseSuggestion[] }>(
        `/inventory/forecast${weekStart ? `?weekStart=${weekStart}` : ''}`
      ),
  },

  sales: {
    getAll: (params?: { startDate?: string; endDate?: string }) => {
      const query = params ? new URLSearchParams(params as Record<string, string>).toString() : '';
      return request<SalesRecord[]>(`/sales${query ? `?${query}` : ''}`);
    },
    create: (data: Omit<SalesRecord, 'id'>) =>
      request<SalesRecord>('/sales', { method: 'POST', body: JSON.stringify(data) }),
  },

  dashboard: {
    getStats: () => request<DashboardStats>('/dashboard/stats'),
  },

  weather: {
    getForecast: (date: string) => request<WeatherForecast>(`/weather/${date}`),
  },

  simulation: {
    getProfit: (data: { scheduleId: string; menuItems?: any[] }) =>
      request<ProfitSimulation>('/simulation/profit', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },
};
