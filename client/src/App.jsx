import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchMe } from "./store/authSlice";
import PrivateRoute from "./routes/PrivateRoute";
import RoleRoute from "./routes/RoleRoute";
import GuestRoute from "./routes/GuestRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import EmployeeDetail from "./pages/EmployeeDetail";
import Directory from "./pages/Directory";

const App = () => {
  const dispatch = useDispatch();
  const checked = useSelector((state) => state.auth.checked);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  if (!checked) {
    return <div className="flex min-h-screen items-center justify-center text-gray-500">Loading...</div>;
  }

  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<PrivateRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route element={<RoleRoute allow={["MANAGER", "HR"]} />}>
          <Route path="/employees/:code" element={<EmployeeDetail />} />
        </Route>
        <Route element={<RoleRoute allow={["HR"]} />}>
          <Route path="/directory" element={<Directory />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
