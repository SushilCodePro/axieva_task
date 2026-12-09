import RoleBadge from "./RoleBadge";

// what to show when the hr system has no data for this person
const externalNotes = {
  NOT_FOUND: "No extra details in the HR system yet.",
  UNAVAILABLE: "HR system is not reachable right now. Try again later.",
  NOT_LINKED: "Not linked to the HR system.",
};

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : "-");

const Field = ({ label, value }) => (
  <div>
    <dt className="text-xs uppercase tracking-wide text-gray-400">{label}</dt>
    <dd className="mt-0.5 text-sm text-gray-800">{value || "-"}</dd>
  </div>
);

const ProfileCard = ({ employee }) => {
  const ext = employee.external;

  return (
    <div className="rounded-xl bg-white p-6 shadow">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-semibold text-gray-800">{employee.name}</h1>
        <RoleBadge role={employee.role} />
        {!employee.isActive && (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">Inactive</span>
        )}
      </div>
      <p className="mt-1 text-sm text-gray-500">
        {employee.employeeCode} · {employee.email}
      </p>

      <h2 className="mt-6 mb-3 text-sm font-semibold text-gray-600">Company details</h2>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Department" value={employee.department} />
        <Field label="Designation" value={employee.designation} />
        <Field label="Joined on" value={formatDate(employee.joiningDate)} />
      </dl>

      <h2 className="mt-6 mb-3 text-sm font-semibold text-gray-600">From HR system</h2>
      {ext ? (
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Phone" value={ext.phone} />
          <Field label="Location" value={ext.location} />
          <Field label="Experience" value={ext.experienceYears != null ? `${ext.experienceYears} years` : null} />
          <div className="sm:col-span-3">
            <dt className="text-xs uppercase tracking-wide text-gray-400">Skills</dt>
            <dd className="mt-1 flex flex-wrap gap-2">
              {ext.skills.length === 0 && <span className="text-sm text-gray-800">-</span>}
              {ext.skills.map((skill) => (
                <span key={skill} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                  {skill}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="rounded-lg bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
          {externalNotes[employee.externalStatus] || externalNotes.UNAVAILABLE}
        </p>
      )}
    </div>
  );
};

export default ProfileCard;
