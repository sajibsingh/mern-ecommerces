import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { logout } from "../redux/authSlice.js";

function Navbar() {
  const dispatch = useDispatch();

  const cartItems = useSelector((state) => state.cart.cartItems);

  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <nav>
      <Link to="/">Home</Link>

      {" | "}

      <Link to="/products">Products!</Link>

      {" | "}

      <Link to="/cart">Cart ({cartCount})</Link>

      {" | "}

      {isAuthenticated ? (
        <>
          <span>Welcome, {user?.name}</span>

          {" | "}

          <Link to="/my-orders">My Orders</Link>

          {user?.role === "admin" && (
            <>
              {" | "}

              <Link to="/admin/orders">Admin Orders</Link>
            </>
          )}

          {" | "}

          <button onClick={handleLogout}>Logout</button>
        </>
      ) : (
        <>
          <Link to="/register">Register</Link>

          {" | "}

          <Link to="/login">Login</Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;

// Product Filter feature development
