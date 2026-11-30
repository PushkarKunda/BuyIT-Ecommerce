import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../lib/api";

const initialState = {
    isAuthenticated: false,
    isLoading: true,
    initialized: false,
    user: null,
};

export const registerUser = createAsyncThunk(
    "auth/register",
    async (formData) => {
        const response = await api.post("/api/auth/register", formData);
        return response.data;
    }
);

export const loginUser = createAsyncThunk(
    "auth/login",
    async (formData) => {
        const response = await api.post("/api/auth/login", formData);
        return response.data;
    }
);

export const logoutUser = createAsyncThunk(
    "auth/logout",
    async () => {
        const response = await api.post("/api/auth/logout", {});
        return response.data;
    }
);

export const checkAuth = createAsyncThunk(
    "auth/checkAuth",
    async () => {
        const response = await api.get("/api/auth/auth-middleware", {
            headers: {
                'Cache-Control': 'no-cache, no-store, must-revalidate, proxy-revalidate',
                'Expires': '0'
            }
        });
        return response.data;
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(registerUser.pending, (state) => {
            state.isLoading = true;
        }).addCase(registerUser.fulfilled, (state) => {
            state.isLoading = false;
            state.isAuthenticated = false;
            state.user = null;
        }).addCase(registerUser.rejected, (state) => {
            state.isLoading = false;
            state.isAuthenticated = false;
            state.user = null;
        }).addCase(loginUser.pending, (state) => {
            state.isLoading = true;
        }).addCase(loginUser.fulfilled, (state, action) => {
            state.isLoading = false;
            state.isAuthenticated = action.payload.success ? true : false;
            state.user = action.payload.success ? action.payload.user : null;
        }).addCase(loginUser.rejected, (state) => {
            state.isLoading = false;
            state.isAuthenticated = false;
            state.user = null;
        }).addCase(checkAuth.pending, (state) => {
            state.isLoading = true;
        }).addCase(checkAuth.fulfilled, (state, action) => {
            state.isLoading = false;
            state.initialized = true;
            state.isAuthenticated = action.payload.success ? true : false;
            state.user = action.payload.success ? action.payload.user : null;
        }).addCase(checkAuth.rejected, (state) => {
            state.isLoading = false;
            state.initialized = true;
            state.isAuthenticated = false;
            state.user = null;
        }).addCase(logoutUser.pending, (state) => {
            state.isLoading = true;
        }).addCase(logoutUser.fulfilled, (state) => {
            state.isLoading = false;
            state.isAuthenticated = false;
            state.user = null;
        }).addCase(logoutUser.rejected, (state) => {
            state.isLoading = false;
            state.isAuthenticated = false;
            state.user = null;
        })
    }
})

export const { setUser } = authSlice.actions;
export default authSlice.reducer;