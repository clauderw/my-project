
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Slots = () => {
    const [slotData, setSlotData] = useState({ slotNumber: '', slotStatus: 'Available' });
    const [allSlots, setAllSlots] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Fetch all 500 slots
    const fetchSlots = async () => {
        try {
           // Check for extra slashes or missing 'http'
const res = await axios.get('http://localhost:5000/api/slots');
            // Sort 1 to 500
            const sorted = res.data.sort((a, b) => a.SlotNumber - b.SlotNumber);
            setAllSlots(sorted);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching slots", err);
        }
    };

    useEffect(() => {
        fetchSlots();
        const interval = setInterval(fetchSlots, 10000); // Auto-refresh every 10s
        return () => clearInterval(interval);
    }, []);

    // 2. Manual Update (For maintenance or manual overrides)
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/slots', slotData);
            alert(`Slot ${slotData.slotNumber} updated!`);
            setSlotData({ slotNumber: '', slotStatus: 'Available' });
            fetchSlots();
        } catch (error) {
            alert("Update failed. Check if slot exists.");
        }
    };

    return (
        <div className="flex flex-col items-center min-h-screen bg-gray-100 p-4 md:p-8">
            {/* Control Panel */}
            <div className="bg-yellow p-6 rounded-2xl shadow-lg w-full max-w-md mb-8 border border-yellow-100">
                <h2 className="text-xl font-black mb-4 text-blue-900 uppercase tracking-tight">Manual Control</h2>
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <input 
                        type="number" placeholder="Slot Number" 
                        className="border-2 border-gray-200 p-3 rounded-xl focus:border-blue-500 outline-none transition"
                        value={slotData.slotNumber}
                        onChange={(e) => setSlotData({...slotData, slotNumber: e.target.value})}
                        required 
                    />
                    <select 
                        className="border-2 border-gray-200 p-3 rounded-xl bg-white"
                        value={slotData.slotStatus}
                        onChange={(e) => setSlotData({...slotData, slotStatus: e.target.value})}
                    >
                        <option value="Available">Available (Green)</option>
                        <option value="Occupied">Occupied (Red)</option>
                        <option value="Maintenance">Maintenance (Gray)</option>
                    </select>
                    <button className="bg-green-700 text-white p-3 rounded-xl font-bold hover:bg-blue-800 transition shadow-md">
                        Update Status
                    </button>
                </form>
            </div>

            {/* Parking Grid */}
            <div className="bg-white p-6 rounded-3xl shadow-2xl w-full max-w-6xl border border-gray-200">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <h3 className="text-2xl font-black text-gray-800 uppercase">Live Parking Map (1-500)</h3>
                    <div className="flex gap-4 p-2 bg-gray-50 rounded-lg border">
                        <StatusLegend color="bg-green-500" label="Free" />
                        <StatusLegend color="bg-red-500" label="Full" />
                        <StatusLegend color="bg-gray-400" label="Fix" />
                    </div>
                </div>

                {loading ? (
                    <div className="h-96 flex items-center justify-center text-gray-400 italic">Syncing with database...</div>
                ) : (
                    <div className="grid grid-cols-5 sm:grid-cols-10 md:grid-cols-15 lg:grid-cols-20 gap-2 overflow-y-auto max-h-[600px] p-2 custom-scrollbar">
                        {allSlots.map(slot => (
                            <div 
                                key={slot.SlotNumber} 
                                className={`h-10 w-10 flex items-center justify-center rounded-lg text-[10px] font-bold text-white transition-all transform hover:scale-110 shadow-sm
                                    ${slot.SlotStatus === 'Available' ? 'bg-blue-500 shadow-green-200' : 
                                      slot.SlotStatus === 'Occupied' ? 'bg-red-500 shadow-red-200' : 'bg-gray-400'}
                                `}
                                title={`Slot ${slot.SlotNumber}: ${slot.SlotStatus}`}
                            >
                                {slot.SlotNumber}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const StatusLegend = ({ color, label }) => (
    <div className="flex items-center gap-1 text-[10px] font-bold text-gray-600 uppercase">
        <div className={`w-3 h-3 ${color} rounded-sm`}></div> {label}
    </div>
);

export default Slots;