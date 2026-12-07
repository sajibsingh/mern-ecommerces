import express from "express";
import auth from "../middleware/auth.js";
import {
  initiateBkashPayment,
  handleBkashCallback,
} from "../controllers/paymentController.js";

const router = express.Router();

// পেমেন্ট শুরু করার রাস্তা (পোস্ট রিকোয়েস্ট)
router.post("/bkash/create", auth, initiateBkashPayment);

// bKash থেকে ফিরে আসার রাস্তা (গেট রিকোয়েস্ট - এখানে auth লাগবে না কারণ এটি bKash সার্ভার থেকে সরাসরি হিট হয়)
router.get("/bkash/callback", handleBkashCallback);

export default router;
