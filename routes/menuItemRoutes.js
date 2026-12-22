// Part 5, endpoints 6-10.
import express from 'express';
import pagination from '../middleware/pagination.js';
import {
  getAllMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../controllers/menuItemController.js';

const router = express.Router();

router.get('/', pagination, getAllMenuItems); // 6
router.get('/:id', getMenuItem); // 7
router.post('/', createMenuItem); // 8
router.patch('/:id', updateMenuItem); // 9
router.delete('/:id', deleteMenuItem); // 10

export default router;
