
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Cars = () => {
    const [car, setCar] = useState({ plateNumber: '', driverName: '', phoneNumber: '', slotNumber: '' });
    const [slots, setSlots] = useState([]);
    const [lastEntry, setLastEntry] = useState(null);

    // Fetch slots from the database to show in the dropdown
    const fetchSlots = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/slots');
            setSlots(res.data);
        } catch (err) {
            console.error("Error fetching slots");
        }
    };

    useEffect(() => { fetchSlots(); }, []);

    const handleRegister = (e) => {
        e.preventDefault();

        // VALIDATION: Check if selected slot is available
        const selectedSlot = slots.find(s => s.SlotNumber === parseInt(car.slotNumber));
        if (selectedSlot && selectedSlot.SlotStatus !== 'Available') {
            alert(`Slot ${car.slotNumber} is currently ${selectedSlot.SlotStatus}. Please choose another.`);
            return;
        }

        axios.post('http://localhost:5000/api/cars', car)
            .then(res => {
                setLastEntry(res.data);
                setCar({ plateNumber: '', driverName: '', phoneNumber: '', slotNumber: '' });
alert(`Registered successfully to Slot: ${res.data.assignedSlot}`);
                fetchSlots(); // Refresh list to show slot is now occupied
            })
            .catch(err => alert(err.response?.data?.message || "Error"));
    };

    return (
        <div className="p-6 max-w-md mx-auto bg-white rounded-xl shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Car Check-In</h2>
            <form onSubmit={handleRegister} className="space-y-4">
                <input className="w-full border p-3 rounded" placeholder="Plate Number" value={car.plateNumber} onChange={e => setCar({...car, plateNumber: e.target.value})} required />
                <input className="w-full border p-3 rounded" placeholder="Driver Name" value={car.driverName} onChange={e => setCar({...car, driverName: e.target.value})} required />
                
                <label className="block text-sm font-medium text-gray-700">Select Parking Slot</label>
                <select 
                    className="w-full border p-3 rounded bg-blue" 
                    value={car.slotNumber} 
                    onChange={e => setCar({...car, slotNumber: e.target.value})} 
                    required
                >
                    <option value="">-- Choose a Slot here--</option>
                    {slots.map(slot => (
                        <option 
                            key={slot.SlotNumber} 
                            value={slot.SlotNumber}
                            className={slot.SlotStatus === 'Available' ? 'text-green-600' : 'text-red-600'}
                        >
                            Slot {slot.SlotNumber} ({slot.SlotStatus})
                        </option>
                    ))}
                </select>

                <button className="w-full bg-green-700 text-white p-3 rounded font-bold hover:bg-yellow-800 transition">
                    Register & Occupy Slot
                </button>
            </form>

            {lastEntry && (
                <div className="mt-6 p-4 bg-green-50 border-l-4 border-blue-500 rounded">
                    <p className="text-sm"><strong>Last Check-in:</strong> {lastEntry.time}</p>
                    <p className="text-sm"><strong>Slot:</strong> {lastEntry.slot}</p>
                </div>
            )}
        </div>
    );
};

export default Cars;