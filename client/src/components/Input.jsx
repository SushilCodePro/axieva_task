const Input = ({ label, ...props }) => {
  return (
    <label className="block mb-4">
      <span className="text-sm text-gray-600">{label}</span>
      <input
        {...props}
        className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-800 focus:border-blue-500 focus:outline-none"
      />
    </label>
  );
};

export default Input;
