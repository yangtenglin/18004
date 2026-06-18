import type { DashboardStats } from '../../../shared/types.js';
import {
  vehicleRepository,
  scheduleRepository,
  inventoryRepository,
  salesRepository,
  locationRepository
} from '../repositories/index.js';

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const today = formatDate(new Date());

  const [vehicles, schedules, inventory, sales, locations] = await Promise.all([
    vehicleRepository.getAll(),
    scheduleRepository.getAll(),
    inventoryRepository.getAll(),
    salesRepository.getAll(),
    locationRepository.getAll()
  ]);

  const todaySchedules = schedules.filter(
    s => s.date === today && s.status !== 'cancelled'
  ).length;

  const activeVehicles = vehicles.filter(v => v.status === 'active').length;

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weeklySales = sales.filter(s => new Date(s.date) >= weekAgo);
  const weeklyRevenue = weeklySales.reduce((sum, s) => sum + s.totalRevenue, 0);

  const lowStockItems = inventory.filter(i => i.currentStock < i.minStock).length;

  const locationCounts: Record<string, number> = {};
  for (const schedule of schedules.filter(s => s.status !== 'cancelled')) {
    locationCounts[schedule.locationId] = (locationCounts[schedule.locationId] || 0) + 1;
  }

  let topLocation: DashboardStats['topLocation'] = null;
  if (Object.keys(locationCounts).length > 0) {
    const [locationId, count] = Object.entries(locationCounts).sort((a, b) => b[1] - a[1])[0];
    const location = locations.find(l => l.id === locationId);
    if (location) {
      topLocation = { name: location.name, count };
    }
  }

  const weeklyTrend: DashboardStats['weeklyTrend'] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = formatDate(date);
    const dayRevenue = sales
      .filter(s => s.date === dateStr)
      .reduce((sum, s) => sum + s.totalRevenue, 0);
    weeklyTrend.push({ date: dateStr.slice(5), revenue: dayRevenue });
  }

  return {
    todaySchedules,
    activeVehicles,
    weeklyRevenue,
    lowStockItems,
    topLocation,
    weeklyTrend
  };
}
