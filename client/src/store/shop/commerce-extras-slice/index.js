import { createSlice } from "@reduxjs/toolkit";
import { readStorage, writeStorage } from "@/lib/storage";

const initialState = {
  savedForLater: readStorage("saved-for-later", []),
  coupon: readStorage("coupon", null),
};

const commerceExtrasSlice = createSlice({
  name: "commerceExtras",
  initialState,
  reducers: {
    saveForLater: (state, action) => {
      const product = action.payload;
      if (!product?._id) return;
      if (!state.savedForLater.some((item) => item._id === product._id)) {
        state.savedForLater = [product, ...state.savedForLater].slice(0, 30);
        writeStorage("saved-for-later", state.savedForLater);
      }
    },
    removeSavedItem: (state, action) => {
      state.savedForLater = state.savedForLater.filter(
        (item) => item._id !== action.payload
      );
      writeStorage("saved-for-later", state.savedForLater);
    },
    setCoupon: (state, action) => {
      state.coupon = action.payload;
      writeStorage("coupon", state.coupon);
    },
    clearCoupon: (state) => {
      state.coupon = null;
      writeStorage("coupon", null);
    },
  },
});

export const { saveForLater, removeSavedItem, setCoupon, clearCoupon } =
  commerceExtrasSlice.actions;

export default commerceExtrasSlice.reducer;
