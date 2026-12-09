import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";
import Navbar from "../components/Navbar";

const PrivateRoute = () => {
  const user = useSelector((state) => state.auth.user);
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </>
  );
};

export default PrivateRoute;
