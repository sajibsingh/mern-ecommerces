import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";

import { clearCart } from "../redux/cartSlice.js";

function PaymentSuccess() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();

  const trxID = searchParams.get("trxID");
  const orderId = searchParams.get("orderId");

  // পেমেন্ট সফল হলে তবেই কার্ট খালি করা হয়
  useEffect(() => {
    dispatch(clearCart());
  }, [dispatch]);

  return (
    <div>
      <h1>Payment Successful ✅</h1>

      <p>Your bKash payment was completed successfully.</p>

      {trxID && <p>Transaction ID: {trxID}</p>}
      {orderId && <p>Order ID: {orderId}</p>}

      {orderId && <Link to={`/orders/${orderId}`}>View Order</Link>}
      <br />
      <Link to="/my-orders">My Orders</Link>
    </div>
  );
}

export default PaymentSuccess;
