import { Router } from 'express';
import { locationRepository } from '../repositories/index.js';
import { validateBody } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const locations = await locationRepository.getAll();
    res.json(locations);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const location = await locationRepository.getById(req.params.id);
    if (!location) {
      res.status(404).json({ error: 'Location not found' });
      return;
    }
    res.json(location);
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  validateBody({
    name: 'string',
    address: 'string',
    lat: 'number',
    lng: 'number',
    capacity: 'number',
    allowedTimeSlots: 'any',
    amenities: 'any',
    rating: 'number',
    notes: 'string'
  }),
  async (req, res, next) => {
    try {
      const location = await locationRepository.create(req.body);
      res.status(201).json(location);
    } catch (err) {
      next(err);
    }
  }
);

router.put('/:id', async (req, res, next) => {
  try {
    const location = await locationRepository.update(req.params.id, req.body);
    if (!location) {
      res.status(404).json({ error: 'Location not found' });
      return;
    }
    res.json(location);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const success = await locationRepository.delete(req.params.id);
    if (!success) {
      res.status(404).json({ error: 'Location not found' });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
