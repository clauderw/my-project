const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const cors = require('cors');
const jwt = require('jsonwebtoken')
const SECRET = "12345"

const app = express();
app.use(express.json());
app.use(cors());
const authMiddleware = require('./middleware/auth.js');

// Database connection using the required database name 
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "PSSMS"
});

db.connect((err) => {
  if (err) {
    console.error('MySQL connection failed:', err);
    return process.exit(1);
  }
console.log("MySQL connection successful");
});

app.post('/signup', async (req, res) => {
    // Change these to lowercase to match your React state
    const { username, email, password } = req.body;
    
    try {
        // Handle the case where password might be missing
        if (!password) {
            return res.status(400).json({ error: "Password is required" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = "INSERT INTO User (Username, Email, Password) VALUES (?, ?, ?)";
        db.query(sql, [username, email, hashedPassword], (err, result) => {
            if (err) {
                console.error(err); // Log the actual error to your terminal
                return res.status(500).json({ error: "Database error or user exists" });
            }
            return res.status(201).json({ message: "User registered successfully" });
        });
    } catch (error) {
        console.error("Bcrypt error:", error);
        res.status(500).json({ error: "Server error" });
    }
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM User WHERE Email = ?";
    
    db.query(sql, [email], async (err, data) => {
        if (err) return res.status(500).json(err);
        if (data.length === 0) return res.status(404).json("User not found");

        // Compare hashed password
        const validPassword = await bcrypt.compare(password, data[0].Password);
        if (!validPassword) return res.status(400).json("Wrong password");

        // Generate Token
        const token = jwt.sign({ id: data[0].UserID }, SECRET, { expiresIn: "1h" });
        return res.json({ message: "Login success", token });
    });
});




/// 2. POST ROUTE: This handles the update request from Slots.jsx
app.post('/api/slots', (req, res) => {
    // Destructure the data sent from Axios
    const { slotNumber, slotStatus } = req.body;

    // Validate that we have data
    if (!slotNumber || !slotStatus) {
        return res.status(400).json({ error: "Missing slotNumber or slotStatus" });
    }

    const sql = "UPDATE ParkingSlot SET SlotStatus = ? WHERE SlotNumber = ?";
    
    db.query(sql, [slotStatus, slotNumber], (err, result) => {
        if (err) {
            console.error("Database Error:", err);
            return res.status(500).json({ error: "Database update failed" });
        }

        // Check if the slot actually exists in the DB
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Slot not found" });
        }

        res.json({ message: "Slot updated successfully" });
    });
});



// 2. POST ROUTE: Use this if you need to manually update or add a slot
app.post('/api/slots/update', (req, res) => {
    const { slotNumber, slotStatus } = req.body;
    const sql = "INSERT INTO ParkingSlot (SlotNumber, SlotStatus) VALUES (?, ?) ON DUPLICATE KEY UPDATE SlotStatus = ?";
    
    db.query(sql, [slotNumber, slotStatus, slotStatus], (err, result) => {
        if (err) {
            console.error("Error updating slot:", err);
            return res.status(500).json(err);
        }
        res.json({ message: "Slot status updated" });
    });
});

// 3. Register Car (Auto-assigns first available slot from 1-500)
app.post('/api/cars', (req, res) => {
    const { plateNumber, driverName, phoneNumber } = req.body;

    // Find the first available spot
    const findSql = "SELECT SlotNumber FROM ParkingSlot WHERE SlotStatus = 'Available' ORDER BY SlotNumber ASC LIMIT 1";
    
    db.query(findSql, (err, results) => {
        if (err || results.length === 0) return res.status(400).json({ error: "Parking Full!" });

        const slot = results[0].SlotNumber;

        // Transaction: Add Car and Occupy Slot
        db.query("INSERT INTO Car (PlateNumber, DriverName, PhoneNumber) VALUES (?, ?, ?)", [plateNumber, driverName, phoneNumber], (err) => {
            if (err) return res.status(500).json({ error: "Car already in system" });

            db.query("INSERT INTO ParkingRecord (PlateNumber, SlotNumber, EntryTime) VALUES (?, ?, NOW())", [plateNumber, slot], (err) => {
                db.query("UPDATE ParkingSlot SET SlotStatus = 'Occupied' WHERE SlotNumber = ?", [slot], () => {
                    res.status(201).json({ message: "Success", assignedSlot: slot });
                });
            });
        });
    });
});


 //3. PARKING RECORD: FULL CRUD (Insert, Update, Delete, Retrieve) 
// --- GET: Fetch all slots for the grid ---
app.get('/api/slots', (req, res) => {
    db.query("SELECT * FROM ParkingSlot ORDER BY SlotNumber ASC", (err, results) => {
        if (err) {
            console.error("GET Error:", err);
            return res.status(500).json({ error: "Database error" });
        }
        res.json(results);
    });
});

app.post('/api/slots/seed', (req, res) => {
    let values = [];
    for (let i = 1; i <= 500; i++) {
        values.push([i, 'Available']);
    }
    const sql = "INSERT IGNORE INTO ParkingSlot (SlotNumber, SlotStatus) VALUES ?";
    
    db.query(sql, [values], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "500 Slots created successfully!", affectedRows: result.affectedRows });
    });
});





app.post('/api/records/checkout', (req, res) => {
    const { recordId, slotNumber } = req.body;
    const exitTime = new Date();

    // 1. Get the EntryTime to calculate duration
    db.query("SELECT EntryTime FROM ParkingRecord WHERE RecordID = ?", [recordId], (err, results) => {
        if (err || results.length === 0) return res.status(404).json("Record not found");

        const entryTime = new Date(results[0].EntryTime);
        const diffInMs = exitTime - entryTime;
        const diffInHours = Math.ceil(diffInMs / (1000 * 60 * 60)); // Round up to nearest hour
        const totalCost = diffInHours * 500;

        // 2. Update ParkingRecord with ExitTime and Duration
        const updateRecord = "UPDATE ParkingRecord SET ExitTime = ?, Duration = ? WHERE RecordID = ?";
        db.query(updateRecord, [exitTime, `${diffInHours} hours`, recordId], () => {
            
            // 3. Make Slot Available again
            db.query("UPDATE ParkingSlot SET SlotStatus = 'Available' WHERE SlotNumber = ?", [slotNumber], () => {
                
                // 4. Insert into Payment table automatically
                const sqlPayment = "INSERT INTO Payment (RecordID, AmountPaid, PaymentDate) VALUES (?, ?, ?)";
                db.query(sqlPayment, [recordId, totalCost, exitTime], (err) => {
                    if (err) return res.status(500).json(err);
                    res.json({ 
                        message: "Checked out successfully", 
                        hours: diffInHours, 
                        totalAmount: totalCost 
                    });
                });
            });
        });
    });
});

app.get('/api/payments', (req, res) => {
    // We JOIN with ParkingRecord so we can get the Plate and Duration
    const sql = `
        SELECT 
            p.PaymentID, 
            p.RecordID, 
            p.AmountPaid, 
            p.PaymentDate, 
            r.PlateNumber, 
            r.Duration 
        FROM Payment p
        JOIN ParkingRecord r ON p.RecordID = r.RecordID
        ORDER BY p.PaymentDate DESC
    `;
    
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});


app.put('/api/records/:id', (req, res) => {
    const { exitTime, duration } = req.body;
    const sql = "UPDATE ParkingRecord SET ExitTime = ?, Duration = ? WHERE RecordID = ?";
    db.query(sql, [exitTime, duration, req.params.id], (err) => res.send("Record Updated"));
});

app.delete('/api/records/:id', (req, res) => {
    db.query("DELETE FROM ParkingRecord WHERE RecordID = ?", [req.params.id], (err) => res.send("Deleted"));
});

// SMART RECORD: Adds record + Updates Slot Status automatically
app.post('/api/records/auto', (req, res) => {
    const { plateNumber, slotNumber } = req.body;
    const entryTime = new Date();

    // 1. Create the record
    const sqlRecord = "INSERT INTO ParkingRecord (PlateNumber, SlotNumber, EntryTime) VALUES (?, ?, ?)";
    db.query(sqlRecord, [plateNumber, slotNumber, entryTime], (err, result) => {
        if (err) return res.status(500).json(err);
        
        const recordId = result.insertId;

        // 2. Automatically update Slot to 'Occupied'
        const sqlUpdateSlot = "UPDATE ParkingSlot SET SlotStatus = 'Occupied' WHERE SlotNumber = ?";
        db.query(sqlUpdateSlot, [slotNumber]);

        // 3. Automatically create a Payment entry (e.g., fixed fee of 100 RWF)
        const sqlPayment = "INSERT INTO Payment (RecordID, AmountPaid, PaymentDate) VALUES (?, ?, ?)";
        db.query(sqlPayment, [recordId, 1000, entryTime], (err) => {
            if (err) console.log("Payment Error:", err);
            res.json({ message: "Record, Slot, and Payment updated automatically!" });
        });
    });
});

app.delete('/api/records/:id/:slotNumber', (req, res) => {
    const { id, slotNumber } = req.params;
    
    // 1. Delete the record
    db.query("DELETE FROM ParkingRecord WHERE RecordID = ?", [id], () => {
        // 2. Immediately make the slot AVAILABLE again
        db.query("UPDATE ParkingSlot SET SlotStatus = 'Available' WHERE SlotNumber = ?", [slotNumber], () => {
            res.send("Car removed and slot is now available");
        });
    });
});

// 4. PAYMENT: Insert only [cite: 63]
app.post('/api/payments', (req, res) => {
    const { recordId, amount, date } = req.body;
    const sql = "INSERT INTO Payment (RecordID, AmountPaid, PaymentDate) VALUES (?, ?, ?)";
    db.query(sql, [recordId, amount, date], (err) => res.send("Payment Recorded"));
});
app.get('/api/reports/summary', (req, res) => {
    const sql = `
        SELECT 
            (SELECT COALESCE(SUM(AmountPaid), 0) FROM Payment WHERE DATE(PaymentDate) = CURDATE()) as totalRevenue,
            (SELECT COUNT(*) FROM ParkingRecord WHERE DATE(EntryTime) = CURDATE()) as totalCars,
            (SELECT COUNT(*) FROM ParkingSlot WHERE SlotStatus = 'Occupied') as currentlyParked
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("SQL Error:", err);
            return res.status(500).json({ error: "Database query failed" });
        }
        
        // results[0] contains the columns from our subqueries
        res.json({
            totalRevenue: results[0].totalRevenue,
            totalCars: results[0].totalCars,
            currentlyParked: results[0].currentlyParked
        });
    });
});

// Get detailed payment list for the report table
app.get('/api/reports/payments', (req, res) => {
    const sql = "SELECT * FROM Payment ORDER BY PaymentDate DESC";
    db.query(sql, (err, data) => {
        if (err) return res.status(500).json(err);
        res.json(data);
    });
});

// --- GET: Fetch all records (This fixes your 404 error) ---
app.get('/api/records', (req, res) => {
    db.query("SELECT * FROM ParkingRecord ORDER BY EntryTime DESC", (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// --- UPDATE: Modify a record (Completing your unfinished code) ---
app.put('/api/records/:id', (req, res) => {
    const { plateNumber, slotNumber } = req.body;
    const sql = "UPDATE ParkingRecord SET PlateNumber = ?, SlotNumber = ? WHERE RecordID = ?";
    db.query(sql, [plateNumber, slotNumber, req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Record updated successfully" });
    });
});

// --- DELETE: Remove a record (Requirement 8) ---
app.delete('/api/records/:id', (req, res) => {
    const sql = "DELETE FROM ParkingRecord WHERE RecordID = ?";
    db.query(sql, [req.params.id], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Record deleted successfully" });
    });
});

// --- REPORT: Get total revenue (Requirement 8) ---
app.get('/api/reports/total', (req, res) => {
    db.query("SELECT SUM(AmountPaid) AS total FROM Payment", (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ total: result[0].total || 0 });
    });
});


app.listen(5000, () => console.log("Server running on port 5000"));