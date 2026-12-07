import express from "express";
import admin from "../middleware/admin.js";
import {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  getAllOrders,
} from "../controllers/orderController.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.post("/", auth, createOrder);
router.get("/my-orders", auth, getMyOrders);
router.get("/", auth, admin, getAllOrders);
router.get("/:id", auth, getOrderById);
router.put("/:id/status", auth, admin, updateOrderStatus);

export default router;
