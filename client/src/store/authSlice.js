import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import http, { errorMessage } from "../api/http";

// server sets the cookies, then we load the full profile (same shape as fetchMe)
export const login = createAsyncThunk("auth/login", async (form, { rejectWithValue }) => {
  try {
    await http.post("/auth/login", form);
    const res = await http.get("/employees/me");
    return res.data.data;
  } catch (err) {
    return rejectWithValue(errorMessage(err));
  }
});

export const fetchMe = createAsyncThunk("auth/fetchMe", async (_, { rejectWithValue }) => {
  try {
    const res = await http.get("/employees/me");
    return res.data.data;
  } catch (err) {
    return rejectWithValue(errorMessage(err));
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  // even if this call fails, we still clear the user below
  await http.post("/auth/logout").catch(() => {});
});

// only the user is kept here, never a token (tokens live in httpOnly cookies)
const initialState = {
  user: null,
  checked: false, // true once we know if someone is logged in
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearUser: (state) => {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.checked = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.checked = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { clearUser } = authSlice.actions;
export default authSlice.reducer;
