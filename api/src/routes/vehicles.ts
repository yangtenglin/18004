import { Router } from 'express';
import { vehicleRepository } from '../repositories/index.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const vehicles = await vehicleRepository.getAll();
    res.json(vehicles);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const vehicle = await vehicleRepository.getById(req.params.id);
    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  validateBody({
    plateNumber: 'string',
    name: 'string',
    type: 'string',
    equipment: 'any',
    licenseExpiry: 'string',
    status: 'string',
    operator: 'string',
    phone: 'string'
  }),
  async (req, res, next) => {
    try {
      const now = new Date().toISOString();
      const vehicle = await vehicleRepository.create({
        ...req.body,
        createdAt: now,
        updatedAt: now
      });
      res.status(201).json(vehicle);
    } catch (err) {
      next(err);
    }
  }
);

router.put('/:id', async (req, res, next) => {
  try {
    const vehicle = await vehicleRepository.update(req.params.id, {
      ...req.body,
      updatedAt: new Date().toISOString()
    });
    if (!vehicle) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }
    res.json(vehicle);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const success = await vehicleRepository.delete(req.params.id);
    if (!success) {
      res.status(404).json({ error: 'Vehicle not found' });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
