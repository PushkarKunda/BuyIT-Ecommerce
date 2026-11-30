import { createSlice } from "@reduxjs/toolkit";
import { readStorage, writeStorage } from "@/lib/storage";

const STORAGE_KEY = "wishlist";

const initialState = {
  items: readStorage(STORAGE_KEY, []),
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const product = action.payload;
      if (!product?._id) return;
      const exists = state.items.some((item) => item._id === product._id);
      state.items = exists
        ? state.items.filter((item) => item._id !== product._id)
        : [product, ...state.items].slice(0, 60);
      writeStorage(STORAGE_KEY, state.items);
    },
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter((item) => item._id !== action.payload);
      writeStorage(STORAGE_KEY, state.items);
    },
    clearWishlist: (state) => {
      state.items = [];
      writeStorage(STORAGE_KEY, state.items);
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } =
  wishlistSlice.actions;

export default wishlistSlice.reducer;
