import express from 'express';
import {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller.js';
import { protect, authorizeAdmin } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.route('/')
  .post(protect, authorizeAdmin, createProduct)
  .get(getAllProducts);

router.route('/:id')
  .get(getProductById)
  .put(protect, authorizeAdmin, updateProduct)
  .delete(protect, authorizeAdmin, deleteProduct);

export default router;