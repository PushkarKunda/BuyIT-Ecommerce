import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../../lib/api";


const initialState = {
    isLoading: false,
    productList: [],
    productDetails: null,
    detailsLoadedId: null,
    relatedProducts: [],
}

export const fetchAllFilterProducts = createAsyncThunk('/products/fetchAllFilterProducts', async ({filterParams, sortParams, extraParams = {}}) => {

    const query = new URLSearchParams({
        ...filterParams,
        ...extraParams,
        sortBy: sortParams
    })

    const result = await api.get(`/api/shop/products/get?${query}`)

    return result?.data;
})

export const fetchRelatedProducts = createAsyncThunk('/products/fetchRelatedProducts', async ({category, excludeId, limit = 8}) => {
    const query = new URLSearchParams({
        category,
        sortBy: 'popularity',
        limit,
    })

    const result = await api.get(`/api/shop/products/get?${query}`)
    return (result?.data?.data || []).filter((product) => product._id !== excludeId)
})

export const fetchProductDetails = createAsyncThunk('/products/fetchProductDetails', async (id) => {

    const result = await api.get(`/api/shop/products/get/${id}`)

    return result?.data;
})

const shopProductsSlice = createSlice({
    name: "shopProducts",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchAllFilterProducts.pending, (state)=>{
            state.isLoading = true
        }).addCase(fetchAllFilterProducts.fulfilled, (state, action) => {
            state.isLoading = false
            state.productList = action.payload.data
        }).addCase(fetchAllFilterProducts.rejected, (state) => {
            state.isLoading = false
            state.productList = []
        })
        .addCase(fetchProductDetails.pending, (state)=>{
            state.isLoading = true
        }).addCase(fetchProductDetails.fulfilled, (state, action) => {
            state.isLoading = false
            state.productDetails = action.payload.data
            state.detailsLoadedId = action.meta.arg
        }).addCase(fetchProductDetails.rejected, (state, action) => {
            state.isLoading = false
            state.productDetails = null
            state.detailsLoadedId = action.meta.arg
        })
        .addCase(fetchRelatedProducts.pending, (state) => {
            state.relatedProducts = []
        })
        .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
            state.relatedProducts = action.payload
        })
        .addCase(fetchRelatedProducts.rejected, (state) => {
            state.relatedProducts = []
        })
    }
})

export default shopProductsSlice.reducer