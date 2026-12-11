import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/store/axiosInstance";
import { registerError, registerSuccess, toErrorPayload } from "@/store/slices/authSlice";
import { FormData, listResponse } from "@/helpers/interfaces";

 
  export const getWholeSellerDetail = createAsyncThunk<listResponse, FormData>(
    "wholesaler_detail/list",
    async (data, { dispatch, rejectWithValue }) => {
      try {
        // Convert FormData to an object for easy query param handling
        const queryParams = new URLSearchParams(data as any).toString();
  
        const res = await api.get<listResponse>(
          `/v1/auth/wholesale_profile?${queryParams}`
        );
        return res.data;
      } catch (error: any) {
        console.error(error.response?.data || error.message);
        dispatch(registerError(toErrorPayload(error)));
  
        return rejectWithValue(
          error.response?.data ?? {
            success: false,
            message: "An error occurred",
            errors: [],
          }
        );
      }
    }
  );