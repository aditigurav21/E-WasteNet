const mysql = require('mysql2');

const db = mysql.createConnection({
  host: '127.0.0.1',
  user: 'root',
  password: '@aditi2125',
  database: 'dbmsmini',
});

db.connect((err) => {
  if (err) {
    console.error('❌ Database Connection Error:', err.message);
  } else {
    console.log('✅ Connected to the MySQL database!');
    db.end(); // Close the connection
  }
});

/* First Server code :
/*
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',                     // Your MySQL username
  password: '@aditi2125',           // Your MySQL password
  database: 'dbmsmini'              // Your DB name
});

db.connect((err) => {
  if (err) throw err;
  console.log('Connected to MySQL database!');
});

// Root route
app.get('/', (req, res) => {
  res.send('Hello, this is the backend!');
});

app.post('/signup', (req, res) => {
  const { firstName, lastName, address, contact, email, username, password } = req.body;

  const userId = 'USER' + Math.floor(1000 + Math.random() * 9000);
  const values = [firstName, lastName, address, parseInt(contact), email, username, password, userId];

  console.log('Signup data:', values); // This helps us debug

  const sql = `
    INSERT INTO \`User\` 
    (First_Name, Last_Name, Address, Contact, Email, Username, Password, UserId)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("❌ MySQL Error:", err); // Show full error in terminal
      return res.status(500).json({ message: 'Database error during signup', error: err.message });
    }
    res.json({ message: 'Signup successful!', userId });
  });
});


// LOGIN route - Verify credentials
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  const sql = `SELECT * FROM User WHERE Username = ? AND Password = ?`;
  db.query(sql, [username, password], (err, results) => {
    if (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: 'Database error during login' });
    }

    if (results.length > 0) {
      res.json({ message: 'Login successful!' });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
*/