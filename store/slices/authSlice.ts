"use client";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { log } from "console";
import { toast } from "react-hot-toast";

export interface User {
  id: string;
  name: string;
  email: string;
  role: number; 
  status : number ;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  registerSuccess: {
    success: boolean;
    message: string;
  };
  globalErrorAlert: {
    success: boolean;
    message: string;
  };
}

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  loading: true,
  registerSuccess: { success: false, message: "" },
  globalErrorAlert: { success: false, message: "" },
};

/**
 * Turns whatever a failed request threw into a plain { success, message } for registerError.
 * Handles API bodies (from store/axiosInstance), raw AxiosErrors (direct axios calls) and network failures.
 */
export const toErrorPayload = (error: any): { success: false; message: string } => {
  const body = error?.response?.data ?? error;
  const apiMessage =
    typeof body?.message === "string" && body.message && body.message !== "An error occurred" ? body.message : null;
  if (apiMessage && !error?.isAxiosError) return { success: false, message: apiMessage };
  if (error?.isAxiosError && !error.response)
    return { success: false, message: "Could not reach the server. Please check your connection and try again." };
  const fromResponse = error?.response?.data?.message;
  return { success: false, message: fromResponse || apiMessage || "Something went wrong. Please try again." };
};

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loadUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.loading = false;
      state.isAuthenticated = true;
    },
    loadUserError: (state, action: PayloadAction<{ message: string }>) => {
      // toast.error(action.payload.message);
      state.loading = false;
      state.isAuthenticated = false;
    },
    logoutSuccess: (state) => {
      state.user = null;
      state.loading = false;
      state.isAuthenticated = false;
    },
    registerSuccess: (
      state,
      action: PayloadAction<{ success: boolean; message: string }>
    ) => {
      toast.success(action.payload.message);
      state.registerSuccess = action.payload;
      state.globalErrorAlert = { success: false, message: "" };
    },
    registerError: (
      state,
      action: PayloadAction<{ success: boolean; message: string }>
    ) => {
      // payload is undefined on network errors (no server response)
      const message = action.payload?.message || "Something went wrong. Please try again.";
      toast.error(message);
      state.globalErrorAlert = action.payload ?? { success: false, message };
      state.registerSuccess = { success: false, message: "" };
    },
  },
});

export const {
  loadUser,
  registerSuccess,
  registerError,
  logoutSuccess,
  loadUserError,
} = authSlice.actions;
export default authSlice.reducer;
