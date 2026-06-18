import { Router } from 'express';
import { scheduleRepository } from '../repositories/index.js';
import { validateBody } from '../middleware/errorHandler.js';
import { checkConflict } from '../services/ConflictService.js';
import type { Schedule } from '../../../shared/types.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    let schedules = await scheduleRepository.getAll();
    const { startDate, endDate } = req.query;

    if (startDate && typeof startDate === 'string') {
      schedules = schedules.filter(s => s.date >= startDate);
    }
    if (endDate && typeof endDate === 'string') {
      schedules = schedules.filter(s => s.date <= endDate);
    }

    res.json(schedules);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const schedule = await scheduleRepository.getById(req.params.id);
    if (!schedule) {
      res.status(404).json({ error: 'Schedule not found' });
      return;
    }
    res.json(schedule);
  } catch (err) {
    next(err);
  }
});

router.post(
  '/check-conflict',
  validateBody({
    vehicleId: 'string',
    locationId: 'string',
    date: 'string',
    timeSlot: 'any'
  }),
  async (req, res, next) => {
    try {
      const { vehicleId, locationId, date, timeSlot } = req.body;
      const result = await checkConflict(vehicleId, locationId, date, timeSlot);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/',
  validateBody({
    vehicleId: 'string',
    locationId: 'string',
    date: 'string',
    timeSlot: 'any',
    estimatedRevenue: 'number'
  }),
  async (req, res, next) => {
    try {
      const { vehicleId, locationId, date, timeSlot } = req.body;

      const conflict = await checkConflict(vehicleId, locationId, date, timeSlot);
      if (conflict.hasConflict) {
        res.status(409).json(conflict);
        return;
      }

      const schedule: Omit<Schedule, 'id' | 'createdAt'> = {
        ...req.body,
        status: req.body.status || 'scheduled'
      };

      const newSchedule = await scheduleRepository.create({
        ...schedule,
        createdAt: new Date().toISOString()
      });

      res.status(201).json(newSchedule);
    } catch (err) {
      next(err);
    }
  }
);

router.put('/:id', async (req, res, next) => {
  try {
    const existing = await scheduleRepository.getById(req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Schedule not found' });
      return;
    }

    const { vehicleId, locationId, date, timeSlot } = { ...existing, ...req.body };
    if (vehicleId && locationId && date && timeSlot) {
      const conflict = await checkConflict(
        vehicleId,
        locationId,
        date,
        timeSlot,
        req.params.id
      );
      if (conflict.hasConflict) {
        res.status(409).json(conflict);
        return;
      }
    }

    const schedule = await scheduleRepository.update(req.params.id, req.body);
    res.json(schedule);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const schedule = await scheduleRepository.getById(req.params.id);
    if (!schedule) {
      res.status(404).json({ error: 'Schedule not found' });
      return;
    }

    const updated = await scheduleRepository.update(req.params.id, {
      status: 'cancelled'
    });

    res.json({ success: true, schedule: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
