import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ availableSlots: 0, currentlyParked: 0, totalRevenue: 0 });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/reports/summary');
      const slotsRes = await axios.get('http://localhost:5000/api/slots');
      const totalSlots = slotsRes.data.length;
      const availableSlots = slotsRes.data.filter(s => s.SlotStatus === 'Available').length;
      setStats({
        availableSlots,
        currentlyParked: res.data.currentlyParked,
        totalRevenue: res.data.totalRevenue
      });
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar Navigation  */}
      <aside className="w-64 bg-blue-500 text-white flex flex-col">
        <div className="p-6 text-2xl font-bold border-b border-blue-700">
          SmartPark
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/cars" className="block p-3 hover:bg-green-700 rounded transition">Car Management</Link>
          <Link to="/slots" className="block p-3 hover:bg-green-700 rounded transition">Parking Slots</Link>
          <Link to="/records" className="block p-3 hover:bg-green-700 rounded transition">Parking Records</Link>
          <Link to="/payments" className="block p-3 hover:bg-green-700 rounded transition">Payments</Link>
          <Link to="/reports" className="block p-3 hover:bg-green-700 rounded transition">View Reports</Link>
        </nav>
        
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white shadow p-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">Management Overview</h2>
          <span className="text-sm text-gray-500">kicukiro District, Rwanda</span>
        </header>
        
        <div className="p-6 overflow-y-auto">
          {/* Dashboard Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-yellow p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
              <h3 className="text-gray-500 text-sm font-medium">Available Slots</h3>
              <p className="text-2xl font-bold">{loading ? '...' : stats.availableSlots}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
              <h3 className="text-gray-500 text-sm font-medium">Active Parkings</h3>
              <p className="text-2xl font-bold">{loading ? '...' : stats.currentlyParked}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
              <h3 className="text-gray-500 text-sm font-medium">Today's Revenue</h3>
              <p className="text-2xl font-bold">{loading ? '...' : `${stats.totalRevenue} RWF`}</p>
            </div>
          </div>

          <div className="mt-8 bg-white p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
            <p className="text-gray-600">Welcome to the SmartPark Digital System. Use the sidebar to record car entries, exits, and process payments.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
