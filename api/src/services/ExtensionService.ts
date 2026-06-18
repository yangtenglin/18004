import type { WeatherForecast, ProfitSimulation, Schedule, MenuItem } from '../../../shared/types.js';
import { scheduleRepository, menuRepository } from '../repositories/index.js';

const weatherWeights: Record<string, number> = {
  sunny: 1.2,
  cloudy: 1.0,
  rainy: 0.7,
  snowy: 0.5
};

export async function getWeatherForecast(date: string): Promise<WeatherForecast> {
  const conditions: WeatherForecast['condition'][] = ['sunny', 'cloudy', 'rainy', 'snowy'];
  const randomCondition = conditions[Math.floor(Math.random() * 3)];
  const baseTemp = 20 + Math.random() * 15;

  return {
    date,
    condition: randomCondition,
    temperature: Math.round(baseTemp * 10) / 10,
    weight: weatherWeights[randomCondition]
  };
}

export function getWeatherWeight(condition: string): number {
  return weatherWeights[condition] || 1.0;
}

export async function simulateProfit(
  scheduleId: string,
  menuItems: MenuItem[]
): Promise<ProfitSimulation | null> {
  const schedule = await scheduleRepository.getById(scheduleId);
  if (!schedule) return null;

  const allMenuItems = await menuRepository.getAll();
  const items = menuItems.length > 0 ? menuItems : allMenuItems;

  let estimatedRevenue = 0;
  let estimatedCost = 0;

  for (const item of items) {
    const estimatedSales = item.estimatedSales[schedule.locationId] || 20;
    const weatherMultiplier = schedule.weather ? getWeatherWeight(schedule.weather) : 1.0;
    const adjustedSales = Math.round(estimatedSales * weatherMultiplier);

    estimatedRevenue += adjustedSales * item.price;
    estimatedCost += adjustedSales * item.cost;
  }

  const fixedCost = 100;
  estimatedCost += fixedCost;

  const estimatedProfit = estimatedRevenue - estimatedCost;
  const contributionMargin = estimatedRevenue > 0 ? estimatedProfit / estimatedRevenue : 0;
  const breakEvenPoint = fixedCost / (contributionMargin || 0.5);

  return {
    scheduleId,
    estimatedCost: Math.round(estimatedCost * 100) / 100,
    estimatedRevenue: Math.round(estimatedRevenue * 100) / 100,
    estimatedProfit: Math.round(estimatedProfit * 100) / 100,
    breakEvenPoint: Math.round(breakEvenPoint * 100) / 100
  };
}

export function calculateLocationRating(
  locationId: string,
  schedules: Schedule[],
  salesRecords: { locationId: string; rating?: number }[]
): number {
  const locationSales = salesRecords.filter(s => s.locationId === locationId && s.rating);
  if (locationSales.length === 0) return 4.0;

  const sum = locationSales.reduce((acc, s) => acc + (s.rating || 4), 0);
  return Math.round((sum / locationSales.length) * 10) / 10;
}

export function applyWeatherAdjustment(
  baseEstimate: number,
  weather: string
): number {
  const weight = getWeatherWeight(weather);
  return Math.round(baseEstimate * weight);
}
