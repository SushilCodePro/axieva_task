import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateEmployee } from "../store/employeesSlice";
import { fetchMe } from "../store/authSlice";
import Input from "./Input";

const EditEmployeeForm = ({ employee }) => {
  const dispatch = useDispatch();
  const me = useSelector((state) => state.auth.user);
  const isSelf = me.employeeCode === employee.employeeCode;

  const [form, setForm] = useState({
    department: employee.department,
    designation: employee.designation,
    isActive: employee.isActive,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      await dispatch(updateEmployee({ code: employee.employeeCode, changes: form })).unwrap();
      // hr edited own record, so refresh the navbar / dashboard copy too
      if (isSelf) dispatch(fetchMe());
      setMessage({ type: "ok", text: "Saved" });
    } catch (msg) {
      setMessage({ type: "error", text: msg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-6 rounded-xl bg-white p-6 shadow">
      <h2 className="mb-4 text-sm font-semibold text-gray-600">Edit employee (HR)</h2>

      {message.text && (
        <p
          className={`mb-4 rounded-lg px-3 py-2 text-sm ${
            message.type === "ok" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Input label="Department" name="department" value={form.department} onChange={handleChange} required maxLength={50} />
          <Input label="Designation" name="designation" value={form.designation} onChange={handleChange} required maxLength={50} />
        </div>

        <label className="mb-4 flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} disabled={isSelf} />
          Active
          {isSelf && <span className="text-xs text-gray-400">(you can't deactivate yourself)</span>}
        </label>
        {!form.isActive && !isSelf && (
          <p className="mb-4 text-xs text-red-600">Saving this will log the employee out right away.</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
};

export default EditEmployeeForm;
