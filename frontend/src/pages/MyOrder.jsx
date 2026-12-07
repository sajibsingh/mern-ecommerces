import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "http://localhost:3000/api/orders/my-orders",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setOrders(data.orders);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, []);

  if (loading) {
    return <h2>Loading orders...</h2>;
  }

  if (error) {
    return <h2>Error: {error}</h2>;
  }

  return (
    <div>
      <h1>My Orders</h1>

      {orders.length === 0 ? (
        <p>You have no orders yet.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id}>
            <h2>Order ID: {order._id}</h2>

            <p>Order Date: {new Date(order.createdAt).toLocaleDateString()}</p>

            <p>Payment Method: {order.paymentMethod}</p>

            <p>Payment Status: {order.paymentStatus}</p>

            <p>Order Status: {order.orderStatus}</p>

            <h3>Items</h3>

            {order.items.map((item) => (
              <div key={item.product}>
                <p>
                  {item.name} × {item.quantity}
                </p>

                <p>Price: ৳{item.price}</p>

                <p>Item Total: ৳{item.price * item.quantity}</p>
              </div>
            ))}

            <h3>Total: ৳{order.total}</h3>
            <Link to={`/orders/${order._id}`}>View Details</Link>

            <hr />
          </div>
        ))
      )}
    </div>
  );
}

export default MyOrders;
