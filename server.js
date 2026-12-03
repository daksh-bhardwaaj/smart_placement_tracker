// ============================================================
// server.js - Main Backend Server File
// ============================================================
// WHAT IS THIS FILE?
// This is the main file that starts our backend server.
// Think of it as the "main entrance" of our backend.
// It:
//   1. Creates an Express app (our web server)
//   2. Sets up middleware (extra features)
//   3. Connects our routes (API endpoints)
//   4. Starts listening on a port (like opening a shop)
//
// HOW TO RUN:
//   Open terminal in the 'backend' folder
//   Run: node server.js
//   You'll see: "Server is Running on port 5000"
// ============================================================

// Step 1: Import required packages
// 'require' in Node.js is like 'import' - it loads a package
const express = require('express'); // Express helps us create a web server easily
const cors = require('cors');       // CORS allows our frontend (different port) to talk to backend

// Step 2: Import our routes file
const applicationRoutes = require('./routes/applications');

// Step 3: Create an Express application
const app = express(); // 'app' is our web server object

// Step 4: Define which port to run on
const PORT = 5000; // Our server will run at http://localhost:5000

// ============================================================
// MIDDLEWARE SETUP
// Middleware = code that runs between receiving request and sending response
// Like security guards that check/prepare requests before they reach routes
// ============================================================

// Enable CORS - This allows our HTML frontend (running on a different port or file)
// to make requests to this backend. Without this, browser blocks the request.
app.use(cors());

// Enable JSON parsing
// When frontend sends data (like a form), it sends JSON text.
// This middleware converts that JSON text into a JavaScript object
// so we can use it as req.body in our routes.
app.use(express.json());

// Enable URL-encoded data parsing
// This handles form data submitted via HTML forms
app.use(express.urlencoded({ extended: true }));

// ============================================================
// ROUTE SETUP
// ============================================================

// A simple test route to check if server is working
// When you visit http://localhost:5000/ in browser, you'll see this message
app.get('/', (req, res) => {
    res.send('Smart Placement Tracker Backend is Running!');
});

// Connect all application routes
// All routes in applications.js will be prefixed with /api/applications
// Example: the '/' route in applications.js becomes '/api/applications'
// Example: the '/:id' route becomes '/api/applications/:id'
app.use('/api/applications', applicationRoutes);

// ============================================================
// START THE SERVER
// ============================================================
// app.listen starts the server and makes it wait for requests
// PORT = which port to listen on (5000)
// The function inside runs once when server starts successfully
app.listen(PORT, () => {
    console.log('===========================================');
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log('===========================================');
    console.log('Available API Routes:');
    console.log('  GET    /api/applications          - Get all applications');
    console.log('  GET    /api/applications/stats     - Get statistics');
    console.log('  GET    /api/applications/filter    - Filter by status');
    console.log('  GET    /api/applications/search    - Search applications');
    console.log('  GET    /api/applications/:id       - Get one application');
    console.log('  POST   /api/applications          - Add new application');
    console.log('  PUT    /api/applications/:id       - Update application');
    console.log('  DELETE /api/applications/:id       - Delete application');
    console.log('===========================================');
});
