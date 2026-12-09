import { useState } from "react";
import { useNavigate } from "react-router";

const LookupBox = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!/^EMP\d{3,}$/.test(clean)) {
      setError("Enter a code like EMP003");
      return;
    }
    setError("");
    navigate(`/employees/${clean}`);
  };

  return (
    <div className="mb-6 rounded-xl bg-white p-6 shadow">
      <h2 className="text-sm font-semibold text-gray-600">Find an employee</h2>
      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Employee code, e.g. EMP003"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:outline-none"
        />
        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
          View
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
};

export default LookupBox;
