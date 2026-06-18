import { JsonRepository } from './JsonRepository.js';
import type { Vehicle, Location, Schedule, MenuItem, InventoryItem, SalesRecord } from '../../../shared/types.js';

export const vehicleRepository = new JsonRepository<Vehicle>('vehicles');
export const locationRepository = new JsonRepository<Location>('locations');
export const scheduleRepository = new JsonRepository<Schedule>('schedules');
export const menuRepository = new JsonRepository<MenuItem>('menu');
export const inventoryRepository = new JsonRepository<InventoryItem>('inventory');
export const salesRepository = new JsonRepository<SalesRecord>('sales');
