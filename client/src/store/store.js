import { configureStore } from "@reduxjs/toolkit";
import authReducer, { clearUser } from "./authSlice";
import employeesReducer from "./employeesSlice";
import { setOnSessionExpired } from "../api/http";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employees: employeesReducer,
  },
});

// refresh failed = session is over, drop the user so the app shows login
setOnSessionExpired(() => store.dispatch(clearUser()));
