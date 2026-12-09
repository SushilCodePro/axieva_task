import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchEmployee } from "../store/employeesSlice";
import ProfileCard from "../components/ProfileCard";
import EditEmployeeForm from "../components/EditEmployeeForm";

const EmployeeDetail = () => {
  const { code } = useParams();
  const dispatch = useDispatch();
  const role = useSelector((state) => state.auth.user.role);
  const { selected, selectedLoading, selectedError } = useSelector((state) => state.employees);

  useEffect(() => {
    dispatch(fetchEmployee(code));
  }, [dispatch, code]);

  return (
    <>
      <Link to={role === "HR" ? "/directory" : "/"} className="mb-4 inline-block text-sm text-blue-600 hover:underline">
        ← Back
      </Link>

      {selectedLoading && <p className="text-gray-500">Loading...</p>}
      {selectedError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{selectedError}</p>}

      {selected && (
        <>
          <ProfileCard employee={selected} />
          {/* key resets the form when we move to another employee */}
          {role === "HR" && <EditEmployeeForm key={selected.employeeCode} employee={selected} />}
        </>
      )}
    </>
  );
};

export default EmployeeDetail;
