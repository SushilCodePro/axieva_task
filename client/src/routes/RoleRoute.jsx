import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";

// only hides pages, the real check is on the server
const RoleRoute = ({ allow }) => {
  const user = useSelector((state) => state.auth.user);
  if (!allow.includes(user?.role)) return <Navigate to="/" replace />;
  return <Outlet />;
};

export default RoleRoute;
