
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const app = express();
const port = 3000;

// MySQL connection
const db = mysql.createConnection({
  host: '127.0.0.1',
  user: 'root',
  password: '@aditi2125',
  database: 'dbmsmini',
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database Connection Error:', err.message);
    return;
  }
  console.log('✅ Connected to the MySQL database!');
});

app.use(
  cors());
// Global variable to store centerId
let centerIdStorage = null;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route
app.get('/', (req, res) => {
  res.send('Welcome to the backend API!');
});

// User signup
app.post('/user/signup', (req, res) => {
  const { firstName, lastName, address, contact, email, username, password } = req.body;
  const userId = 'USER' + Math.floor(1000 + Math.random() * 9000);
  const values = [firstName, lastName, address, parseInt(contact), email, username, password, userId];

  const sql = `
    INSERT INTO User (First_Name, Last_Name, Address, Contact, Email, Username, Password, UserId)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(sql, values, (err) => {
    if (err) {
      console.error("❌ MySQL Query Error:", err.message);
      return res.status(500).json({ message: 'Database error during user signup', error: err.message });
    }
   
    res.json({ message: 'User signup successful!', userId });
  });
});

// User login
app.post('/user/login', (req, res) => {
  const { username, password } = req.body;

  const sql = `SELECT UserId FROM User WHERE Username = ? AND Password = ?`;
  db.query(sql, [username, password], (err, results) => {
    if (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: 'Database error during user login' });
    }
/*
    if (results.length > 0) {
      req.session.userId = results[0].UserId;
      req.session.save(() => {
        res.json({ message: 'User login successful!' });
      });
    }*/

      if (results.length > 0) {
        res.status(200).json({
          message: "User login successful!",
          userId: results[0].UserId,
        });
      }
       else {
      res.status(401).json({ message: 'Invalid username or password' });
    }
  });
});

// COLLECTION CENTER Routes
app.post('/collection-center/signup', (req, res) => {
  console.log("Received Data:", req.body); // Debugging received data
  const { name, address, contact, email, capacity, username, password } = req.body;

  const centerId = 'CC' + Math.floor(1000 + Math.random() * 9000);
  const values = [centerId, name, address, parseInt(contact), email, capacity, username, password];

  const sql = `
    INSERT INTO \`Collection_Center\` 
    (centerId, name, address, contact, email, capacity, username, password)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("❌ MySQL Error:", err.message);
      return res.status(500).json({ message: 'Database error during collection center signup', error: err.message });
    }
    res.json({ message: 'Collection center signup successful!', centerId  });
  });
});

// Collection Center Login Route
app.post('/collection-center/login', (req, res) => {
  const { username, password } = req.body;

  const sql = `SELECT centerId FROM Collection_Center WHERE username = ? AND password = ?`;
  db.query(sql, [username, password], (err, results) => {
    if (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: 'Database error during collection center login' });
    }

    if (results.length > 0) {
      res.status(200).json({ 
        message: 'Collection center login successful!',
        centerId :results[0].centerId,
       });
      
    } else {
      res.status(401).json({ message: 'Invalid collection center credentials' });
    }
      
  });
});

// API to fetch all collection centers
app.get('/api/collection-centers', async (req, res) => {
  try {
    const query = 'SELECT centerId, name FROM collection_center';
    const [centers] = await db.promise().query(query); // Using the promise-based API
    res.json(centers);
  } catch (err) {
    console.error('Error fetching collection centers:', err);
    res.status(500).json({ message: 'Error fetching collection centers' });
  }
});

// E-waste submission API
app.post("/api/ewaste", (req, res) => {
  const { eid, UserId, category, quantity, weight, center, pickuptime, centerId } = req.body;
  console.log("Request Data:", req.body);
  if (!eid || !UserId || !category || !quantity || !weight || !center || !pickuptime || !centerId) {
    return res.status(400).json({ message: "All fields are required." });
  }

  const sql = `
    INSERT INTO ewaste (eid, category, quantity, weight, pickuptime, center, UserId , centerId)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [eid,category, quantity, weight, pickuptime, center, UserId, centerId],
    (err, result) => {
      if (err) {
        console.error("Error inserting e-waste data:", err);
        return res.status(500).json({ message: "Database error." });
      }
      res.status(201).json({ message: "E-waste submitted successfully!" });
    }
  );
});

// Route to fetch pickup history for a specific user
app.get("/pickup-history", (req, res) => {
  const userId = req.query.user_id;

  if (!userId) {
    return res.status(400).json({ error: "User ID is required." });
  }
/*
  const query = `
    SELECT pickuptime, category, quantity, weight, 
           CASE 
             WHEN pickuptime < NOW() THEN 'Completed'
             ELSE 'Scheduled'
           END AS status
    FROM ewaste
    WHERE UserId = ?
    ORDER BY pickuptime DESC
  `;
*/

const query = `
    SELECT ew.eid, ew.category, ew.quantity, ew.pickuptime, ew.weight, ew.center,
           r.status
    FROM ewaste ew
    LEFT JOIN record r ON ew.eid = r.ewasteId 
    LEFT JOIN collection_center c ON r.centerId  = c.centerId
    WHERE ew.UserId = ?
    ORDER BY ew.pickuptime DESC
  `;

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.error("Error fetching pickup history:", err);
      return res.status(500).json({ error: "Database error." });
    }
    res.json(results);
  });
});

//collection center backend code
// Backend code in Node.js

// API to fetch requests for a specific center
app.get("/api/requests/:centerId", (req, res) => {
  const centerId = req.params.centerId;
  const query = `SELECT r.recordId, u.First_Name, u.Last_Name, u.Address, e.category, e.quantity, e.pickuptime, e.weight, r.status
                 FROM record r
                 JOIN ewaste e ON r.ewasteId = e.eid
                 JOIN user u ON e.UserId = u.UserId
                 WHERE r.centerId = ?`;

  db.query(query, [centerId], (err, results) => {
    if (err) {
      console.error("Error fetching data:", err);
      return res.status(500).send("Error fetching data");
    }
    res.json(results);
  });
});

// API to update the status of a specific request
app.put("/api/requests/:recordId/status", (req, res) => {
  const recordId = req.params.recordId;
  const { status } = req.body;

  const query = `UPDATE record SET status = ? WHERE recordId = ?`;

  db.query(query, [status, recordId], (err, results) => {
    if (err) {
      console.error("Error updating status:", err);
      return res.status(500).send("Error updating status");
    }

    if (results.affectedRows === 0) {
      return res.status(404).send("Record not found");
    }

    res.send("Status updated successfully");
  });
});

/*
app.get("/center/:centerId/total-requests", async (req, res) => {
  const centerId = req.params.centerId;
  console.log("Center :",centerId);
  try {
    const [rows] = await db.query(
      "SELECT COUNT(*) AS total_requests FROM ewaste WHERE centerId = ?",
      [centerId]
    );
    res.json({ totalRequests: rows[0].total_requests });
  } catch (error) {
    console.error("Error fetching total requests:", error);
    res.status(500).json({ error: "Failed to fetch total requests." });
  }
});
*/

// API endpoint to fetch user data for profile
app.get('/api/user/:userid', (req, res) => {
  const userId = req.params.userid;
  console.log(`Fetching user with UserId: ${userId}`); // Debugging log.

  const query = 'SELECT * FROM user WHERE UserId = ?';
  db.query(query, [userId], (error, results) => {
    if (error) {
      console.error('Database Error:', error);
      return res.status(500).json({ error: 'Database query failed' });
    }
    if (results.length === 0) {
      console.warn('User not found for UserId:', userId); // Debugging log.
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(results[0]);
  });
});


// API endpoint to fetch center data for profile
app.get('/api/collection-center/:centerId', (req, res) => {
  const centerId = req.params.centerId;
  console.log(`Fetching center with CenterId: ${centerId}`); // Debugging log.

  const query = 'SELECT * FROM  collection_center  WHERE centerId = ?';
  db.query(query, [centerId], (error, results) => {
    if (error) {
      console.error('Database Error:', error);
      return res.status(500).json({ error: 'Database query failed' });
    }
    console.log('Database Results:', results); // Log database response
    if (results.length === 0) {
      console.warn('Collection Center not found for centerId:', centerId); // Debugging log.
      return res.status(404).json({ error: 'Center not found' });
    }
    res.json(results[0]);
  });
});

app.put('/api/user/update', (req, res) => {
  const { userId, password, firstName, lastName, email, contact, address } = req.body;

  const query = `
    UPDATE user 
    SET Password = ?, First_Name = ?, Last_Name = ?, Email = ?, Contact = ?, Address = ?
    WHERE UserId = ?
  `;

  db.query(
    query,
    [password, firstName, lastName, email, contact, address, userId],
    (error, results) => {
      if (error) {
        console.error('Database Error:', error);
        return res.status(500).json({ error: 'Failed to update profile' });
      }
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ message: 'Profile updated successfully' });
    }
  );
});

app.put('/api/collection-center/update', (req, res) => {
  const { centerId, password, name, email, contact, address, capacity } = req.body;

  const query = `
    UPDATE collection_center 
    SET password = ?, name = ?, email = ?, contact = ?, address = ?, capacity = ?
    WHERE centerId = ?
  `;

  db.query(
    query,
    [password, name, email, contact, address, capacity, centerId],
    (error, results) => {
      if (error) {
        console.error('Database Error:', error);
        return res.status(500).json({ error: 'Failed to update profile' });
      }
      if (results.affectedRows === 0) {
        return res.status(404).json({ error: 'Collection Center not found' });
      }
      res.json({ message: 'Profile updated successfully' });
    }
  );
});

// To delete a collection center
app.post("/api/close-center", (req, res) => {
  const { closingCenterId } = req.body;

  // Get a new centerId to transfer to (e.g., first other available center)
  const getNewCenterQuery = `SELECT centerId FROM collection_center WHERE centerId != ? LIMIT 1`;

  db.query(getNewCenterQuery, [closingCenterId], (err, result) => {
    if (err) {
      console.error("Error fetching new center:", err);
      return res.status(500).json({ message: "Failed to find new center" });
    }

    if (result.length === 0) {
      return res.status(400).json({ message: "No other center available for transfer." });
    }

    const newCenterId = result[0].centerId;

    const transferQuery = `CALL TransferAndDeleteCenter(?, ?)`;
    db.query(transferQuery, [closingCenterId, newCenterId], (err, results) => {
      if (err) {
        console.error("Error transferring center data:", err);
        return res.status(500).json({ message: "Failed to transfer center data" });
      }

      res.json({ message: `Center closed and data moved to center ${newCenter[0].centerName}` });// here added ${newCenter[0].centerName}
    });
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
