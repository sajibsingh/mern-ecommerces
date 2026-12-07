import { useEffect, useState } from "react";

function AdminOrder() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://localhost:3000/api/orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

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

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingOrderId(orderId);

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://localhost:3000/api/orders/${orderId}/status`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            status,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                orderStatus: status,
              }
            : order,
        ),
      );
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (loading) {
    return <h2>Loading orders...</h2>;
  }

  if (error) {
    return <h2>Error: {error}</h2>;
  }

  return (
    <div>
      <h1>Admin Orders</h1>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id}>
            <h2>Order ID: {order._id}</h2>

            <p>Customer ID: {order.user}</p>

            <p>Total: ৳{order.total}</p>

            <p>Payment Method: {order.paymentMethod}</p>

            <p>Payment Status: {order.paymentStatus}</p>

            <p>
              Current Status: <strong>{order.orderStatus}</strong>
            </p>

            <select
              value={order.orderStatus}
              onChange={(e) => updateStatus(order._id, e.target.value)}
              disabled={updatingOrderId === order._id}
            >
              <option value="Processing">Processing</option>

              <option value="Shipped">Shipped</option>

              <option value="Out for Delivery">Out for Delivery</option>

              <option value="Delivered">Delivered</option>

              <option value="Cancelled">Cancelled</option>
            </select>

            {updatingOrderId === order._id && <p>Updating status...</p>}

            <hr />
          </div>
        ))
      )}
    </div>
  );
}

export default AdminOrder;
