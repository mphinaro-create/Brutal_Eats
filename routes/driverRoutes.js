// Part 8, endpoints 21-24.
import express from 'express';
import pagination from '../middleware/pagination.js';
import validate from '../middleware/validate.js';
import { driverQueryRules } from '../middleware/driverValidator.js';
import {
  getAllDrivers,
  createDriver,
  updateDriver,
  deleteDriver,
} from '../controllers/driverController.js';
import { authenticate, can } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate, can('driver:manage'));

router.get('/', driverQueryRules, validate, pagination, getAllDrivers); // 21
router.post('/', createDriver); // 22
router.patch('/:id', updateDriver); // 23
router.delete('/:id', deleteDriver); // 24

export default router;
