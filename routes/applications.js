// ============================================================
// routes/applications.js - All API Routes
// ============================================================
// WHAT IS THIS FILE?
// This file contains all the API routes (endpoints) for our app.
// Think of routes like different phone numbers:
//   - Call /api/applications --> Get all applications
//   - Call /api/applications/1 --> Get application with ID 1
//   - etc.
//
// WHAT IS AN API ROUTE?
// A route is a URL path + HTTP method that does something.
// GET    = Read data
// POST   = Add new data
// PUT    = Update existing data
// DELETE = Remove data
//
// WHAT ARE PARAMETERISED QUERIES?
// Instead of writing:  "SELECT * WHERE name = 'Google'"  (DANGEROUS - SQL Injection risk)
// We write:            "SELECT * WHERE name = ?"         (SAFE - ? gets replaced safely)
// The ? is a placeholder. MySQL fills it in safely. This prevents hackers from injecting SQL.
// ============================================================

// Step 1: Import Express and create a router
const express = require('express');
const router = express.Router(); // Router is like a mini Express app for grouping routes

// Step 2: Import our database connection
const db = require('../db');

// ============================================================
// ROUTE 1: GET ALL APPLICATIONS
// URL: GET /api/applications
// What it does: Fetches all applications from the database
// ============================================================
router.get('/', async (req, res) => {
    try {
        // SQL query to get all rows from applications table
        // ORDER BY application_date DESC = newest first
        const query = 'SELECT * FROM applications ORDER BY application_date DESC';

        // Execute the query
        // db.query returns [rows, fields] - we only need rows
        const [rows] = await db.query(query);

        // Send the data back as JSON response
        // Status 200 = Success
        res.status(200).json({
            success: true,
            count: rows.length,     // How many applications found
            data: rows              // The actual application data
        });

    } catch (error) {
        // If something goes wrong, send error message
        console.log('Error fetching applications:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================================
// ROUTE 2: GET DASHBOARD STATISTICS
// URL: GET /api/applications/stats
// What it does: Returns counts for dashboard cards
// ============================================================
router.get('/stats', async (req, res) => {
    try {
        // Count total applications
        const [totalResult] = await db.query('SELECT COUNT(*) AS total FROM applications');

        // Count selected applications (status = 'Selected')
        // ? is a parameterised placeholder - safer than putting value directly in query
        const [selectedResult] = await db.query(
            'SELECT COUNT(*) AS total FROM applications WHERE status = ?',
            ['Selected'] // This array replaces the ? safely
        );

        // Count rejected applications
        const [rejectedResult] = await db.query(
            'SELECT COUNT(*) AS total FROM applications WHERE status = ?',
            ['Rejected']
        );

        // Count pending applications (everything that's not Selected or Rejected)
        const [pendingResult] = await db.query(
            'SELECT COUNT(*) AS total FROM applications WHERE status NOT IN (?, ?)',
            ['Selected', 'Rejected']
        );

        // Send all statistics together
        res.status(200).json({
            success: true,
            data: {
                total: totalResult[0].total,
                selected: selectedResult[0].total,
                rejected: rejectedResult[0].total,
                pending: pendingResult[0].total
            }
        });

    } catch (error) {
        console.log('Error fetching stats:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================================
// ROUTE 3: FILTER APPLICATIONS BY STATUS
// URL: GET /api/applications/filter?status=Applied
// What it does: Returns only applications matching a specific status
// ============================================================
router.get('/filter', async (req, res) => {
    try {
        // req.query.status reads the ?status= part from the URL
        const status = req.query.status;

        // If no status provided, return error
        if (!status) {
            return res.status(400).json({ success: false, message: 'Status is required' });
        }

        // Parameterised query - ? gets replaced with the status value safely
        const query = 'SELECT * FROM applications WHERE status = ? ORDER BY application_date DESC';
        const [rows] = await db.query(query, [status]); // [status] fills the ?

        res.status(200).json({
            success: true,
            count: rows.length,
            data: rows
        });

    } catch (error) {
        console.log('Error filtering applications:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================================
// ROUTE 4: SEARCH APPLICATIONS
// URL: GET /api/applications/search?q=Google
// What it does: Searches by company name or role
// ============================================================
router.get('/search', async (req, res) => {
    try {
        // req.query.q reads the ?q= part from the URL
        const searchTerm = req.query.q;

        if (!searchTerm) {
            return res.status(400).json({ success: false, message: 'Search term required' });
        }

        // LIKE with % means "contains this text anywhere"
        // % is wildcard in SQL (like * in file search)
        // Example: LIKE '%Google%' matches "Google India", "MyGoogle", "Google"
        const query = `
            SELECT * FROM applications 
            WHERE company_name LIKE ? OR role LIKE ?
            ORDER BY application_date DESC
        `;

        // We use the same term twice because we search in two columns
        // We wrap it with % on both sides for "contains" search
        const searchPattern = '%' + searchTerm + '%';
        const [rows] = await db.query(query, [searchPattern, searchPattern]);

        res.status(200).json({
            success: true,
            count: rows.length,
            data: rows
        });

    } catch (error) {
        console.log('Error searching applications:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================================
// ROUTE 5: GET SINGLE APPLICATION BY ID
// URL: GET /api/applications/:id  (example: /api/applications/3)
// What it does: Returns one specific application
// ============================================================
router.get('/:id', async (req, res) => {
    try {
        // req.params.id reads the :id part from the URL
        const applicationId = req.params.id;

        const query = 'SELECT * FROM applications WHERE id = ?';
        const [rows] = await db.query(query, [applicationId]);

        // If no application found with this ID
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        res.status(200).json({
            success: true,
            data: rows[0] // rows[0] = first (and only) result
        });

    } catch (error) {
        console.log('Error fetching application:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================================
// ROUTE 6: ADD NEW APPLICATION
// URL: POST /api/applications
// What it does: Inserts a new application into database
// ============================================================
router.post('/', async (req, res) => {
    try {
        // req.body contains the data sent from the frontend form
        // We "destructure" it to get individual values
        const { company_name, role, package: pkg, status, interview_round, notes, application_date } = req.body;

        // Basic validation - check required fields are not empty
        if (!company_name || !role || !application_date) {
            return res.status(400).json({
                success: false,
                message: 'Company name, role, and application date are required'
            });
        }

        // INSERT query with multiple ? placeholders
        // Each ? corresponds to one value in the array below
        const query = `
            INSERT INTO applications (company_name, role, package, status, interview_round, notes, application_date)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        // Values array - order must match the ? order above
        const values = [
            company_name,
            role,
            pkg || null,                    // If package not provided, store as null
            status || 'Applied',            // Default to 'Applied' if not provided
            interview_round || 'Applied',   // Default to 'Applied'
            notes || null,
            application_date
        ];

        // Execute the insert query
        const [result] = await db.query(query, values);

        // result.insertId = the ID of the newly created row
        res.status(201).json({
            success: true,
            message: 'Application added successfully!',
            insertedId: result.insertId
        });

    } catch (error) {
        console.log('Error adding application:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================================
// ROUTE 7: UPDATE APPLICATION
// URL: PUT /api/applications/:id
// What it does: Updates an existing application
// ============================================================
router.put('/:id', async (req, res) => {
    try {
        const applicationId = req.params.id;

        // Get the updated values from request body
        const { company_name, role, package: pkg, status, interview_round, notes, application_date } = req.body;

        // UPDATE query - SET changes specific columns, WHERE makes sure we only update one row
        const query = `
            UPDATE applications
            SET 
                company_name = ?,
                role = ?,
                package = ?,
                status = ?,
                interview_round = ?,
                notes = ?,
                application_date = ?
            WHERE id = ?
        `;

        const values = [company_name, role, pkg, status, interview_round, notes, application_date, applicationId];
        const [result] = await db.query(query, values);

        // result.affectedRows = how many rows were updated
        // If 0, the ID didn't exist
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        res.status(200).json({ success: true, message: 'Application updated successfully!' });

    } catch (error) {
        console.log('Error updating application:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// ============================================================
// ROUTE 8: DELETE APPLICATION
// URL: DELETE /api/applications/:id
// What it does: Removes an application from database
// ============================================================
router.delete('/:id', async (req, res) => {
    try {
        const applicationId = req.params.id;

        const query = 'DELETE FROM applications WHERE id = ?';
        const [result] = await db.query(query, [applicationId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        res.status(200).json({ success: true, message: 'Application deleted successfully!' });

    } catch (error) {
        console.log('Error deleting application:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Step 3: Export the router so server.js can use it
module.exports = router;
