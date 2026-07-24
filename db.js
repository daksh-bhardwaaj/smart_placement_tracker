// ============================================================
// db.js - Database Connection File
// ============================================================
// WHAT IS THIS FILE?
// This file connects our Node.js backend to MySQL database.
// Think of it like creating a phone line between our app and MySQL.
// We create the connection once here and use it in all other files.
// ============================================================

// Step 1: Import mysql2 library (it lets Node.js talk to MySQL)
const mysql = require('mysql2');

// Step 2: Create a connection pool
// A "pool" is a set of ready-made connections.
// Instead of connecting every time, we reuse existing connections.
// This is faster and more efficient.
const pool = mysql.createPool({
    host: 'localhost',      // Where MySQL is running (your computer = localhost)
    user: 'root',           // Your MySQL username (default is 'root')
    password: 'Mysql@2026',           // Your MySQL password (put your password here if you set one)
    database: 'placement_tracker',  // The database name we created in the SQL file
    waitForConnections: true,       // Wait if all connections are busy
    connectionLimit: 10,            // Maximum 10 connections at once
    queueLimit: 0                   // Unlimited requests can wait
});

// Step 3: Convert pool to use Promises
// Promises let us use async/await syntax which is easier to read
// Without this, we'd have to use confusing "callback" functions
const promisePool = pool.promise();

// Step 4: Export the pool so other files can use it
// "module.exports" means: make this available to other files
module.exports = promisePool;

// ============================================================
// HOW TO USE IN OTHER FILES:
// const db = require('./db');          <-- import it
// const [rows] = await db.query(...); <-- use it
// ============================================================
