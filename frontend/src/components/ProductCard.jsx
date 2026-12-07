import { useDispatch } from "react-redux";
import { addToCart } from "../redux/cartSlice.js";
import { Link } from "react-router-dom";

function ProductCard({ product }) {
  const dispatch = useDispatch();
  const handleAddToCart = () => {
    dispatch(addToCart(product));
  };
  return (
    <div>
      {
        <div>
          <h2>{product.name}</h2>
          <p> {product.description}</p>
          <p>Price: {product.price}</p>
          <p>Category:{product.category}</p>
          <p>Stock{product.stock}</p>
          <button onClick={handleAddToCart}>Add To Cart</button>
          <Link to={`/products/${product._id}`}>View Details</Link>
        </div>
      }
    </div>
  );
}

export default ProductCard;
