import type { TimeSlot, ConflictResult, Schedule } from '../../../shared/types.js';
import { scheduleRepository } from '../repositories/index.js';

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function isTimeOverlap(slot1: TimeSlot, slot2: TimeSlot): boolean {
  const start1 = timeToMinutes(slot1.start);
  const end1 = timeToMinutes(slot1.end);
  const start2 = timeToMinutes(slot2.start);
  const end2 = timeToMinutes(slot2.end);
  return start1 < end2 && start2 < end1;
}

export async function checkConflict(
  vehicleId: string,
  locationId: string,
  date: string,
  timeSlot: TimeSlot,
  excludeScheduleId?: string
): Promise<ConflictResult> {
  const schedules = await scheduleRepository.getAll();
  const sameDaySchedules = schedules.filter(
    s => s.date === date && s.status !== 'cancelled' && s.id !== excludeScheduleId
  );

  for (const schedule of sameDaySchedules) {
    if (schedule.vehicleId === vehicleId && isTimeOverlap(schedule.timeSlot, timeSlot)) {
      return {
        hasConflict: true,
        type: 'vehicle',
        message: `该车辆在 ${schedule.timeSlot.start}-${schedule.timeSlot.end} 已有排班`,
        conflictingScheduleId: schedule.id
      };
    }
  }

  const sameLocationSameTime = sameDaySchedules.filter(
    s => s.locationId === locationId && isTimeOverlap(s.timeSlot, timeSlot)
  );

  if (sameLocationSameTime.length >= 3) {
    return {
      hasConflict: true,
      type: 'location',
      message: '该停靠点此时段容量已满',
      conflictingScheduleId: sameLocationSameTime[0].id
    };
  }

  return { hasConflict: false, type: 'time', message: '无冲突' };
}

export function isScheduleConflict(schedule: Schedule, existingSchedules: Schedule[]): ConflictResult {
  for (const existing of existingSchedules) {
    if (existing.id === schedule.id || existing.status === 'cancelled') continue;
    if (existing.date !== schedule.date) continue;

    if (existing.vehicleId === schedule.vehicleId && isTimeOverlap(existing.timeSlot, schedule.timeSlot)) {
      return {
        hasConflict: true,
        type: 'vehicle',
        message: `车辆冲突：${schedule.timeSlot.start}-${schedule.timeSlot.end} 已被占用`,
        conflictingScheduleId: existing.id
      };
    }
  }

  const sameLocationCount = existingSchedules.filter(
    s => s.date === schedule.date &&
         s.locationId === schedule.locationId &&
         s.status !== 'cancelled' &&
         s.id !== schedule.id &&
         isTimeOverlap(s.timeSlot, schedule.timeSlot)
  ).length;

  if (sameLocationCount >= 3) {
    return {
      hasConflict: true,
      type: 'location',
      message: '停靠点容量已满',
    };
  }

  return { hasConflict: false, type: 'time', message: '无冲突' };
}
