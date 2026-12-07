import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { startBkashPayment } from "../utils/payment.js";

function PaymentFailed() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);

  const orderId = searchParams.get("orderId");
  const msg = searchParams.get("msg");

  const handleRetry = async () => {
    try {
      setLoading(true);
      await startBkashPayment(orderId);
    } catch (error) {
      alert(error.message);
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Payment Failed ❌</h1>

      <p>Your bKash payment was not completed.</p>

      {msg && <p>Reason: {msg}</p>}

      {orderId && (
        <>
          <button onClick={handleRetry} disabled={loading}>
            {loading ? "Redirecting..." : "Try bKash Payment Again"}
          </button>
          <br />
          <Link to={`/orders/${orderId}`}>View Order</Link>
          <br />
        </>
      )}

      <Link to="/my-orders">My Orders</Link>
    </div>
  );
}

export default PaymentFailed;
