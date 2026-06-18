import type { PurchaseSuggestion, Schedule, MenuItem, InventoryItem } from '../../../shared/types.js';
import { scheduleRepository, menuRepository, inventoryRepository } from '../repositories/index.js';

interface IngredientUsage {
  [key: string]: {
    name: string;
    totalUsage: number;
    unit: string;
    pricePerUnit: number;
    currentStock: number;
    minStock: number;
  };
}

export async function generateForecast(weekStart: string): Promise<{
  items: InventoryItem[];
  suggestions: PurchaseSuggestion[];
}> {
  const schedules = await scheduleRepository.getAll();
  const menuItems = await menuRepository.getAll();
  const inventory = await inventoryRepository.getAll();

  const weekStartDate = new Date(weekStart);
  const weekEndDate = new Date(weekStartDate);
  weekEndDate.setDate(weekEndDate.getDate() + 7);

  const weekSchedules = schedules.filter(s => {
    const scheduleDate = new Date(s.date);
    return scheduleDate >= weekStartDate && scheduleDate < weekEndDate && s.status !== 'cancelled';
  });

  const ingredientUsage: IngredientUsage = {};

  for (const schedule of weekSchedules) {
    for (const menuItem of menuItems) {
      const estimatedSales = menuItem.estimatedSales[schedule.locationId] || 20;
      for (const ingredient of menuItem.ingredients) {
        if (!ingredientUsage[ingredient]) {
          const invItem = inventory.find(i => i.name === ingredient);
          ingredientUsage[ingredient] = {
            name: ingredient,
            totalUsage: 0,
            unit: invItem?.unit || '份',
            pricePerUnit: invItem?.pricePerUnit || 0,
            currentStock: invItem?.currentStock || 0,
            minStock: invItem?.minStock || 0
          };
        }
        const usagePerUnit = 0.1;
        ingredientUsage[ingredient].totalUsage += estimatedSales * usagePerUnit;
      }
    }
  }

  const suggestions: PurchaseSuggestion[] = Object.entries(ingredientUsage)
    .map(([key, usage]) => {
      const invItem = inventory.find(i => i.name === key);
      const requiredStock = Math.ceil(usage.totalUsage * 1.2);
      const suggestedQuantity = Math.max(0, requiredStock - usage.currentStock);
      return {
        itemId: invItem?.id || `suggestion_${key}`,
        itemName: key,
        currentStock: usage.currentStock,
        requiredStock,
        suggestedQuantity,
        unit: usage.unit,
        estimatedCost: suggestedQuantity * usage.pricePerUnit
      };
    })
    .filter(s => s.suggestedQuantity > 0)
    .sort((a, b) => b.suggestedQuantity - a.suggestedQuantity);

  return { items: inventory, suggestions };
}

export function calculateIngredientNeeds(
  schedules: Schedule[],
  menuItems: MenuItem[],
  inventory: InventoryItem[]
): PurchaseSuggestion[] {
  const ingredientUsage: IngredientUsage = {};

  for (const schedule of schedules) {
    if (schedule.status === 'cancelled') continue;

    for (const menuItem of menuItems) {
      const estimatedSales = menuItem.estimatedSales[schedule.locationId] || 20;

      for (const ingredient of menuItem.ingredients) {
        if (!ingredientUsage[ingredient]) {
          const invItem = inventory.find(i => i.name === ingredient);
          ingredientUsage[ingredient] = {
            name: ingredient,
            totalUsage: 0,
            unit: invItem?.unit || '份',
            pricePerUnit: invItem?.pricePerUnit || 0,
            currentStock: invItem?.currentStock || 0,
            minStock: invItem?.minStock || 0
          };
        }
        ingredientUsage[ingredient].totalUsage += estimatedSales * 0.1;
      }
    }
  }

  return Object.entries(ingredientUsage)
    .map(([key, usage]) => {
      const invItem = inventory.find(i => i.name === key);
      const requiredStock = Math.ceil(usage.totalUsage * 1.2);
      const suggestedQuantity = Math.max(0, requiredStock - usage.currentStock);
      return {
        itemId: invItem?.id || `suggestion_${key}`,
        itemName: key,
        currentStock: usage.currentStock,
        requiredStock,
        suggestedQuantity,
        unit: usage.unit,
        estimatedCost: suggestedQuantity * usage.pricePerUnit
      };
    })
    .filter(s => s.suggestedQuantity > 0);
}
