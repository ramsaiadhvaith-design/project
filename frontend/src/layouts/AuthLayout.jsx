import { Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">CRMS</h1>
          <p className="text-primary-200">Campus Resource Management System</p>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-8 animate-fade-in">
          <Outlet />
        </div>
        <p className="text-center text-primary-200 mt-6 text-sm">
          &copy; 2024 Campus Resource Management System
        </p>
      </div>
    </div>
  );
};

export default AuthLayout;
