import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { startBkashPayment } from "../utils/payment.js";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`http://localhost:3000/api/orders/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setOrder(data.order);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  const handlePayNow = async () => {
    try {
      await startBkashPayment(order._id);
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) {
    return <h2>Loading order...</h2>;
  }

  if (error) {
    return <h2>Error: {error}</h2>;
  }

  return (
    <div>
      <h1>Order Details</h1>

      <p>Order ID: {order._id}</p>

      <p>Order Date: {new Date(order.createdAt).toLocaleDateString()}</p>

      <hr />

      <h2>Items</h2>

      {order.items.map((item) => (
        <div key={item.product}>
          <h3>{item.name}</h3>

          <p>Price: ৳{item.price}</p>

          <p>Quantity: {item.quantity}</p>

          <p>Item Total: ৳{item.price * item.quantity}</p>

          <hr />
        </div>
      ))}

      <h2>Shipping Address</h2>

      <p>Name: {order.shippingAddress.name}</p>

      <p>Phone: {order.shippingAddress.phone}</p>

      <p>Address: {order.shippingAddress.address}</p>

      <hr />

      <h2>Payment</h2>

      <p>Method: {order.paymentMethod}</p>

      <p>Status: {order.paymentStatus}</p>

      {order.bkashTrxID && <p>bKash Transaction ID: {order.bkashTrxID}</p>}

      {order.paymentMethod === "BKASH" &&
        order.paymentStatus !== "Paid" &&
        order.orderStatus !== "Cancelled" && (
          <button onClick={handlePayNow}>Pay with bKash</button>
        )}

      <h2>Order Status</h2>

      <p>{order.orderStatus}</p>

      <hr />

      <h2>Total: ৳{order.total}</h2>
    </div>
  );
}

export default OrderDetails;
