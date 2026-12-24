// TODO: create the router. See Part 6, endpoints 11-15.
import express from 'express';
import { createOrder } from '../controllers/orderController.js';

const router = express.Router();

router.post('/', createOrder); //11

export default router;
