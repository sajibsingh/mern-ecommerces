import express from "express";
import { createProduct } from "../controllers/productController.js";
import { getProducts } from "../controllers/productController.js";
import { getProductById } from "../controllers/productController.js";

const router = express.Router();

router.post("/", createProduct);
router.get("/", getProducts);
router.get("/:id", getProductById);

export default router;
