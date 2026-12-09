const AuthCard = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow p-8">
        <h1 className="text-2xl font-semibold text-gray-800">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-gray-500">{subtitle}</p>
        {children}
      </div>
    </div>
  );
};

export default AuthCard;
