import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
} from "../redux/cartSlice.js";

function Cart() {
  const dispatch = useDispatch();

  const cartItems = useSelector((state) => state.cart.cartItems);
  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const deliveryCharge = cartItems.length > 0 ? 100 : 0;
  const total = subtotal + deliveryCharge;
  return (
    <div>
      <h1>Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        cartItems.map((item) => (
          <div key={item.productId}>
            <img src={item.image} alt={item.name} width="120" />

            <h2>{item.name}</h2>

            <p>Price: ৳{item.price}</p>

            <div>
              <button
                onClick={() => dispatch(decreaseQuantity(item.productId))}
              >
                -
              </button>

              <span> {item.quantity} </span>

              <button
                onClick={() => dispatch(increaseQuantity(item.productId))}
              >
                +
              </button>
            </div>

            <p>Item Total: Price {item.price * item.quantity}</p>

            <button onClick={() => dispatch(removeFromCart(item.productId))}>
              Remove
            </button>

            <hr />
          </div>
        ))
      )}
      <div>
        <h2>Subtotal:{subtotal}</h2>
        <p>DeliveryCharge:{deliveryCharge}</p>
        <h2>Total:{total}</h2>
        <Link to="/checkout">
          <button>Checkout</button>
        </Link>
      </div>
    </div>
  );
}

export default Cart;
