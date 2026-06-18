export interface TimeSlot {
  start: string;
  end: string;
}

export interface Vehicle {
  id: string;
  plateNumber: string;
  name: string;
  type: 'truck' | 'trailer' | 'cart';
  equipment: string[];
  licenseExpiry: string;
  status: 'active' | 'maintenance' | 'inactive';
  operator: string;
  phone: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Location {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  capacity: number;
  allowedTimeSlots: TimeSlot[];
  amenities: string[];
  rating: number;
  notes: string;
}

export interface Schedule {
  id: string;
  vehicleId: string;
  locationId: string;
  date: string;
  timeSlot: TimeSlot;
  status: 'scheduled' | 'completed' | 'cancelled';
  estimatedRevenue?: number;
  actualRevenue?: number;
  weather?: string;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  ingredients: string[];
  estimatedSales: Record<string, number>;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: '肉类' | '蔬菜' | '主食' | '调料' | '包装' | '饮品' | '水果' | '其他';
  unit: string;
  currentStock: number;
  minStock: number;
  pricePerUnit: number;
  supplier?: string;
  expiryDate?: string;
}

export interface SalesRecord {
  id: string;
  scheduleId: string;
  vehicleId: string;
  locationId: string;
  date: string;
  items: { menuItemId: string; quantity: number }[];
  totalRevenue: number;
  totalAmount: number;
  itemsSold: number;
  weather?: string;
  rating?: number;
}

export interface ConflictResult {
  hasConflict: boolean;
  type: 'vehicle' | 'location' | 'time';
  message: string;
  conflictingScheduleId?: string;
}

export interface PurchaseSuggestion {
  itemId: string;
  itemName: string;
  currentStock: number;
  requiredStock: number;
  suggestedQuantity: number;
  unit: string;
  estimatedCost: number;
}

export interface DashboardStats {
  todaySchedules: number;
  activeVehicles: number;
  weeklyRevenue: number;
  lowStockItems: number;
  topLocation: { name: string; count: number } | null;
  weeklyTrend: { date: string; revenue: number }[];
}

export interface WeatherForecast {
  date: string;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'snowy';
  temperature: number;
  weight: number;
}

export interface ProfitSimulation {
  scheduleId: string;
  estimatedCost: number;
  estimatedRevenue: number;
  estimatedProfit: number;
  breakEvenPoint: number;
}

export interface CheckConflictParams {
  vehicleId: string;
  locationId: string;
  date: string;
  timeSlot: TimeSlot;
  excludeScheduleId?: string;
}
