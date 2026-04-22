import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token'); // Clear session
    navigate('/login');
  };

  return (
    <nav className="bg-yellow-800 text-white shadow-lg p-4 flex justify-between items-center">
      <div className="text-xl font-bold tracking-tight">
        SmartPark <span className="text-xs font-normal opacity-75">PSSMS</span>
      </div>
      
      {/* Menu Options required by Assessment */}
      <div className="hidden md:flex space-x-6 font-medium">
        <Link to="/dashboard" className="hover:text-green-300 transition">Dashboard</Link>
        <Link to="/cars" className="hover:text-green-300 transition">Cars</Link>
        <Link to="/slots" className="hover:text-green-300 transition">Slots</Link>
        <Link to="/records" className="hover:text-green-300 transition">Records</Link>
        <Link to="/payments" className="hover:text-green-300 transition">Payments</Link>
        <Link to="/reports" className="hover:text-green-300 transition">Reports</Link>
      </div>

      <button 
        onClick={handleLogout}
        className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm transition"
      >
        Logout
      </button>
    </nav>
  );
};

export default Navbar;