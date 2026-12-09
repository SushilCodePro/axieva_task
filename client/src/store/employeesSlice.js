import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import http, { errorMessage } from "../api/http";
import { logout, clearUser } from "./authSlice";

// hr only, the server says 403 for anyone else
export const fetchEmployees = createAsyncThunk("employees/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const res = await http.get("/employees");
    return res.data.data;
  } catch (err) {
    return rejectWithValue(errorMessage(err));
  }
});

export const fetchEmployee = createAsyncThunk("employees/fetchOne", async (code, { rejectWithValue }) => {
  try {
    const res = await http.get(`/employees/${encodeURIComponent(code)}`);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(errorMessage(err));
  }
});

export const updateEmployee = createAsyncThunk("employees/update", async ({ code, changes }, { rejectWithValue }) => {
  try {
    const res = await http.patch(`/employees/${encodeURIComponent(code)}`, changes);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(errorMessage(err));
  }
});

const initialState = {
  list: [],
  listLoading: false,
  listError: "",
  selected: null,
  selectedLoading: false,
  selectedError: "",
};

const employeesSlice = createSlice({
  name: "employees",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployees.pending, (state) => {
        state.listLoading = true;
        state.listError = "";
      })
      .addCase(fetchEmployees.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload;
      })
      .addCase(fetchEmployees.rejected, (state, action) => {
        state.listLoading = false;
        state.listError = action.payload;
      })

      .addCase(fetchEmployee.pending, (state) => {
        state.selected = null;
        state.selectedLoading = true;
        state.selectedError = "";
      })
      .addCase(fetchEmployee.fulfilled, (state, action) => {
        state.selectedLoading = false;
        state.selected = action.payload;
      })
      .addCase(fetchEmployee.rejected, (state, action) => {
        state.selectedLoading = false;
        state.selectedError = action.payload;
      })

      // keep the detail page and the directory row in sync after an edit
      .addCase(updateEmployee.fulfilled, (state, action) => {
        const updated = action.payload;
        state.selected = updated;
        state.list = state.list.map((e) => (e.employeeCode === updated.employeeCode ? updated : e));
      })

      // next person on this browser should not see the last one's data
      .addCase(logout.fulfilled, () => initialState)
      .addCase(clearUser, () => initialState);
  },
});

export default employeesSlice.reducer;
