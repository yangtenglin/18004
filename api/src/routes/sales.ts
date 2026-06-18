import { Router } from 'express';
import { salesRepository } from '../repositories/index.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    let sales = await salesRepository.getAll();
    const { startDate, endDate } = req.query;

    if (startDate && typeof startDate === 'string') {
      sales = sales.filter(s => s.date >= startDate);
    }
    if (endDate && typeof endDate === 'string') {
      sales = sales.filter(s => s.date <= endDate);
    }

    res.json(sales);
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  validateBody({
    scheduleId: 'string',
    vehicleId: 'string',
    locationId: 'string',
    date: 'string',
    items: 'any',
    totalRevenue: 'number'
  }),
  async (req, res, next) => {
    try {
      const sale = await salesRepository.create(req.body);
      res.status(201).json(sale);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
