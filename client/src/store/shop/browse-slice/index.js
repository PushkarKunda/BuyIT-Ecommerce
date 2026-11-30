import { createSlice } from "@reduxjs/toolkit";
import { readStorage, writeStorage } from "@/lib/storage";

const initialState = {
  recentlyViewed: readStorage("recently-viewed", []),
  recentSearches: readStorage("recent-searches", []),
};

const browseSlice = createSlice({
  name: "browse",
  initialState,
  reducers: {
    addRecentlyViewed: (state, action) => {
      const product = action.payload;
      if (!product?._id) return;
      state.recentlyViewed = [
        product,
        ...state.recentlyViewed.filter((item) => item._id !== product._id),
      ].slice(0, 12);
      writeStorage("recently-viewed", state.recentlyViewed);
    },
    clearRecentlyViewed: (state) => {
      state.recentlyViewed = [];
      writeStorage("recently-viewed", []);
    },
    addRecentSearch: (state, action) => {
      const term = String(action.payload || "").trim();
      if (!term) return;
      state.recentSearches = [
        term,
        ...state.recentSearches.filter(
          (item) => item.toLowerCase() !== term.toLowerCase()
        ),
      ].slice(0, 6);
      writeStorage("recent-searches", state.recentSearches);
    },
    removeRecentSearch: (state, action) => {
      state.recentSearches = state.recentSearches.filter(
        (item) => item !== action.payload
      );
      writeStorage("recent-searches", state.recentSearches);
    },
    clearRecentSearches: (state) => {
      state.recentSearches = [];
      writeStorage("recent-searches", []);
    },
  },
});

export const {
  addRecentlyViewed,
  clearRecentlyViewed,
  addRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
} = browseSlice.actions;

export default browseSlice.reducer;
