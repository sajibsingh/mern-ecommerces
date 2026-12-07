import mongoose from "mongoose";
import {
  createPayment,
  executePayment,
  queryPayment,
} from "../services/bkashService.js";
import Order from "../models/order.js";

const frontendUrl = () => process.env.FRONTEND_URL || "http://localhost:5173";

const failedRedirect = (res, { orderId, msg } = {}) => {
  const params = new URLSearchParams();
  if (orderId) params.set("orderId", String(orderId));
  if (msg) params.set("msg", msg);
  const qs = params.toString();
  return res.redirect(`${frontendUrl()}/payment/failed${qs ? `?${qs}` : ""}`);
};

// ১. পেমেন্ট শুরু (Initiate Payment)
export const initiateBkashPayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId || !mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({ message: "Valid orderId is required" });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found in database" });
    }

    // অন্য ইউজারের অর্ডারের পেমেন্ট শুরু করা যাবে না
    if (order.user.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "You are not allowed to pay for this order" });
    }

    if (order.paymentMethod !== "BKASH") {
      return res
        .status(400)
        .json({ message: "This order is not a bKash order" });
    }

    if (order.paymentStatus === "Paid") {
      return res.status(400).json({ message: "This order is already paid" });
    }

    if (order.orderStatus === "Cancelled") {
      return res.status(400).json({ message: "This order is cancelled" });
    }

    const paymentData = await createPayment({
      amount: order.total,
      orderId: order._id,
      payerReference: order.shippingAddress.phone,
    });

    // callback এ অর্ডার চেনার জন্য paymentID সংরক্ষণ
    order.bkashPaymentID = paymentData.paymentID;
    order.paymentStatus = "Pending";
    await order.save();

    res.status(200).json({
      bkashURL: paymentData.bkashURL,
      paymentID: paymentData.paymentID,
    });
  } catch (error) {
    res.status(500).json({
      message: "bKash payment initialization failed",
      error: error.message,
    });
  }
};

// ২. bKash callback (bKash থেকে ব্রাউজার এখানে ফিরে আসে)
export const handleBkashCallback = async (req, res) => {
  const { paymentID, status } = req.query;

  try {
    if (!paymentID) {
      return failedRedirect(res, { msg: "Missing paymentID" });
    }

    const order = await Order.findOne({ bkashPaymentID: paymentID });

    if (!order) {
      return failedRedirect(res, { msg: "Order not found for this payment" });
    }

    // একই callback দুইবার এলে (refresh) আবার execute করা হবে না
    if (order.paymentStatus === "Paid") {
      return res.redirect(
        `${frontendUrl()}/payment/success?trxID=${order.bkashTrxID || ""}&orderId=${order._id}`,
      );
    }

    // ইউজার cancel করলে বা failure হলে
    if (status !== "success") {
      order.paymentStatus = status === "failure" ? "Failed" : "Pending";
      await order.save();
      return failedRedirect(res, {
        orderId: order._id,
        msg: status === "cancel" ? "Payment cancelled" : "Payment failed",
      });
    }

    // bKash এর কাছে ফাইনাল টাকা কাটার রিকোয়েস্ট
    let verified = await executePayment(paymentID);

    // 2062 = payment আগেই complete হয়ে গেছে → status query করে দেখি
    if (verified.statusCode === "2062") {
      verified = await queryPayment(paymentID);
    }

    const completed =
      verified.statusCode === "0000" &&
      verified.transactionStatus === "Completed";

    if (!completed) {
      order.paymentStatus = "Failed";
      await order.save();
      return failedRedirect(res, {
        orderId: order._id,
        msg: verified.statusMessage || "Payment was not completed",
      });
    }

    // নিরাপত্তা: ঠিক অর্ডারের টাকাই কাটা হয়েছে কিনা মিলিয়ে দেখা
    const sameOrder =
      !verified.merchantInvoiceNumber ||
      verified.merchantInvoiceNumber === String(order._id);
    const sameAmount = Number(verified.amount) === Number(order.total);

    if (!sameOrder || !sameAmount) {
      console.error("bKash mismatch", {
        orderId: order._id,
        paymentID,
        verified,
      });
      order.paymentStatus = "Failed";
      await order.save();
      return failedRedirect(res, {
        orderId: order._id,
        msg: "Payment verification mismatch",
      });
    }

    order.paymentStatus = "Paid";
    order.bkashTrxID = verified.trxID;
    await order.save();

    return res.redirect(
      `${frontendUrl()}/payment/success?trxID=${verified.trxID}&orderId=${order._id}`,
    );
  } catch (error) {
    console.error("bKash callback error:", error);
    return failedRedirect(res, { msg: error.message });
  }
};
