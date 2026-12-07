import { configureStore } from "@reduxjs/toolkit";

import productReducer from "./productSlice.js";
import cartReducer from "./cartSlice.js";
import authReducer from "./authSlice.js";

const store = configureStore({
  reducer: {
    products: productReducer,
    cart: cartReducer,
    auth: authReducer,
  },
});

export default store;
