import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import RoleBadge from "./RoleBadge";

const Navbar = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-semibold text-gray-800">
          Employee Portal
        </Link>

        <div className="flex items-center gap-3">
          {user.role === "HR" && (
            <Link to="/directory" className="text-sm text-blue-600 hover:underline">
              Directory
            </Link>
          )}
          <span className="text-sm text-gray-700">{user.name}</span>
          <RoleBadge role={user.role} />
          <button
            onClick={() => dispatch(logout())}
            className="rounded-lg border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
