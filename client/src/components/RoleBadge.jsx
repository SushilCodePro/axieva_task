const colors = {
  HR: "bg-purple-100 text-purple-700",
  MANAGER: "bg-blue-100 text-blue-700",
  EMPLOYEE: "bg-gray-100 text-gray-600",
};

const RoleBadge = ({ role }) => (
  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${colors[role] || colors.EMPLOYEE}`}>{role}</span>
);

export default RoleBadge;
