
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Reports = () => {
  const [data, setData] = useState({ 
    totalRevenue: 0, 
    totalCars: 0, 
    currentlyParked: 0 
  });
  const [loading, setLoading] = useState(true);

  const fetchReportData = () => {
    axios.get('http://localhost:5000/api/reports/summary')
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => console.error("Report Error:", err));
  };

  useEffect(() => {
    fetchReportData();
    // Refresh every minute to keep revenue up to date
    const interval = setInterval(fetchReportData, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-8 bg-yellow-100-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-black text-black-900 mb-8 uppercase tracking-tight">
            Daily Business Overview
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Total Revenue */}
          <div className="bg-blue p-8 rounded-3xl shadow-xl border-b-8 border-green-500">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Total Revenue (Today)</h3>
            <p className="text-4xl font-black text-green-600 mt-2">
              {data.totalRevenue.toLocaleString()} <span className="text-xl">RWF</span>
            </p>
          </div>

          {/* Card 2: Total Traffic */}
          <div className="bg-white p-8 rounded-3xl shadow-xl border-b-8 border-blue-500">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Total Cars Handled</h3>
            <p className="text-4xl font-black text-blue-800 mt-2">
              {data.totalCars} <span className="text-xl">Vehicles</span>
            </p>
          </div>

          {/* Card 3: Live Occupancy */}
          <div className="bg-green p-8 rounded-3xl shadow-xl border-b-8 border-orange-500">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest">Currently Parked</h3>
            <div className="flex items-baseline gap-2 mt-2">
                <p className="text-4xl font-black text-orange-600">{data.currentlyParked}</p>
                <p className="text-gray-400 font-bold">/ 500 SLOTS</p>
            </div>
            {/* Small progress bar */}
            <div className="w-full bg-gray-100 h-2 rounded-full mt-4">
                <div 
                    className="bg-orange-500 h-2 rounded-full transition-all duration-1000" 
                    style={{ width: `${(data.currentlyParked / 500) * 100}%` }}
                ></div>
            </div>
          </div>
        </div>

        {/* Informational Note */}
        <div className="mt-12 bg-yellow-50 p-6 rounded-2xl border border-blue-100 flex items-center gap-4">
            <div className="bg-blue-600 text-white p-2 rounded-full">!</div>
            <p className="text-blue-800 text-sm font-medium">
                Reports are generated automatically based on <strong>Entry Records</strong> and <strong>Completed Payments</strong>. 
                Manual slot overrides do not affect revenue calculations.
            </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;