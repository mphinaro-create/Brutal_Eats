// Part 6, endpoints 11-15.
import express from 'express';
import pagination from '../middleware/pagination.js';
import {
  createOrder,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  deleteOrder,
} from '../controllers/orderController.js';

const router = express.Router();

router.post('/', createOrder); // 11
router.get('/', pagination, getAllOrders); // 12
router.get('/:id', getOrder); // 13
router.patch('/:id/status', updateOrderStatus); // 14
router.delete('/:id', deleteOrder); // 15

export default router;
