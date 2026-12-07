import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { clearCart } from "../redux/cartSlice.js";
import { startBkashPayment } from "../utils/payment.js";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);

  const cartItems = useSelector((state) => state.cart.cartItems);

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const deliveryCharge = cartItems.length > 0 ? 100 : 0;

  const total = subtotal + deliveryCharge;

  const handlePlaceOrder = async () => {
    let redirectingToBkash = false;

    if (!name || !phone || !address) {
      alert("Please fill in all customer information");
      return;
    }

    if (cartItems.length === 0) {
      alert("Your cart is empty");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const orderItems = cartItems.map((item) => ({
        product: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }));

      const response = await fetch("http://localhost:3000/api/orders", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          items: orderItems,

          shippingAddress: {
            name,
            phone,
            address,
          },

          paymentMethod,

          total,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      // bKash হলে অর্ডার তৈরির পর bKash পেজে পাঠানো হবে
      // (কার্ট খালি হবে পেমেন্ট সফল হলে, success পেজে)
      if (paymentMethod === "BKASH") {
        redirectingToBkash = true;
        await startBkashPayment(data.order._id);
        return;
      }

      // Cash on Delivery
      alert("Order placed successfully");

      dispatch(clearCart());

      navigate("/");
    } catch (error) {
      redirectingToBkash = false;
      alert(error.message);
    } finally {
      if (!redirectingToBkash) {
        setLoading(false);
      }
    }
  };

  return (
    <div>
      <h1>Checkout</h1>

      <h2>Customer Information</h2>

      <div>
        <label>Name</label>
        <br />

        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <br />

      <div>
        <label>Phone</label>
        <br />

        <input
          type="text"
          placeholder="Enter your phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <br />

      <div>
        <label>Address</label>
        <br />

        <textarea
          placeholder="Enter your delivery address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>

      <hr />

      <h2>Payment Method</h2>

      <label>
        <input
          type="radio"
          value="COD"
          checked={paymentMethod === "COD"}
          onChange={(e) => setPaymentMethod(e.target.value)}
        />
        Cash on Delivery
      </label>

      <br />

      <label>
        <input
          type="radio"
          value="BKASH"
          checked={paymentMethod === "BKASH"}
          onChange={(e) => setPaymentMethod(e.target.value)}
        />
        bKash
      </label>

      <hr />

      <h2>Order Summary</h2>

      {cartItems.map((item) => (
        <div key={item.productId}>
          <p>
            {item.name} × {item.quantity}
          </p>

          <p>৳{item.price * item.quantity}</p>
        </div>
      ))}

      <hr />

      <p>Subtotal: ৳{subtotal}</p>

      <p>Delivery Charge: ৳{deliveryCharge}</p>

      <h2>Total: ৳{total}</h2>

      <button onClick={handlePlaceOrder} disabled={loading}>
        {loading
          ? paymentMethod === "BKASH"
            ? "Redirecting to bKash..."
            : "Placing Order..."
          : paymentMethod === "BKASH"
            ? "Pay with bKash"
            : "Place Order"}
      </button>
    </div>
  );
}

export default Checkout;
