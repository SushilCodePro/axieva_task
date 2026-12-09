import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchEmployees } from "../store/employeesSlice";
import RoleBadge from "../components/RoleBadge";

const hrDataLabel = {
  OK: { text: "Available", className: "text-green-700" },
  NOT_FOUND: { text: "No data", className: "text-gray-500" },
  NOT_LINKED: { text: "Not linked", className: "text-gray-500" },
  UNAVAILABLE: { text: "Unavailable", className: "text-yellow-700" },
};

const Directory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list, listLoading, listError } = useSelector((state) => state.employees);

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  return (
    <div className="rounded-xl bg-white p-6 shadow">
      <h1 className="mb-4 text-xl font-semibold text-gray-800">Employee directory</h1>

      {listLoading && <p className="text-gray-500">Loading...</p>}
      {listError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{listError}</p>}

      {!listLoading && !listError && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs uppercase text-gray-400">
              <tr>
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Department</th>
                <th className="py-2 pr-4">Designation</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">HR data</th>
              </tr>
            </thead>
            <tbody>
              {list.map((e) => {
                const hr = hrDataLabel[e.externalStatus] || hrDataLabel.UNAVAILABLE;
                return (
                  <tr
                    key={e.employeeCode}
                    onClick={() => navigate(`/employees/${e.employeeCode}`)}
                    className="cursor-pointer border-b last:border-0 hover:bg-gray-50"
                  >
                    <td className="py-2 pr-4 font-mono text-gray-600">{e.employeeCode}</td>
                    <td className="py-2 pr-4 text-gray-800">{e.name}</td>
                    <td className="py-2 pr-4 text-gray-600">{e.department || "-"}</td>
                    <td className="py-2 pr-4 text-gray-600">{e.designation || "-"}</td>
                    <td className="py-2 pr-4">
                      <RoleBadge role={e.role} />
                    </td>
                    <td className={`py-2 pr-4 ${e.isActive ? "text-green-700" : "text-red-600"}`}>
                      {e.isActive ? "Active" : "Inactive"}
                    </td>
                    <td className={`py-2 ${hr.className}`}>{hr.text}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Directory;
