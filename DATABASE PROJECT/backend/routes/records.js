const express = require('express');
const router = express.Router();
const db = require('../config/db');

// CREATE - Add record
router.post('/', (req, res) => {
  try {
    const { patient_name, diagnosis, prescription, status, record_date } = req.body;
    
    // Validation
    if (!patient_name || !diagnosis || !status || !record_date) {
      return res.status(400).json({ 
        success: false, 
        error: 'All required fields must be provided' 
      });
    }
    
    const sql = `
      INSERT INTO records (patient_name, diagnosis, prescription, status, record_date)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    db.run(sql, [patient_name, diagnosis, prescription || '', status, record_date], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      res.status(201).json({
        success: true,
        message: 'Record created successfully',
        recordId: this.lastID
      });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// READ - Get all records
router.get('/', (req, res) => {
  try {
    const sql = 'SELECT * FROM records ORDER BY created_at DESC';
    
    db.all(sql, [], (err, rows) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      res.status(200).json({ success: true, data: rows || [] });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// READ - Get single record
router.get('/:id', (req, res) => {
  try {
    const sql = 'SELECT * FROM records WHERE id = ?';
    
    db.get(sql, [req.params.id], (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      if (!row) {
        return res.status(404).json({ success: false, error: 'Record not found' });
      }
      res.status(200).json({ success: true, data: row });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// UPDATE - Update record
router.put('/:id', (req, res) => {
  try {
    const { patient_name, diagnosis, prescription, status, record_date } = req.body;
    
    // Validation
    if (!patient_name || !diagnosis || !status || !record_date) {
      return res.status(400).json({ 
        success: false, 
        error: 'All required fields must be provided' 
      });
    }
    
    const sql = `
      UPDATE records 
      SET patient_name = ?, diagnosis = ?, prescription = ?, status = ?, record_date = ?
      WHERE id = ?
    `;
    
    db.run(sql, [patient_name, diagnosis, prescription || '', status, record_date, req.params.id], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ success: false, error: 'Record not found' });
      }
      res.status(200).json({ success: true, message: 'Record updated successfully' });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE - Delete record
router.delete('/:id', (req, res) => {
  try {
    const sql = 'DELETE FROM records WHERE id = ?';
    
    db.run(sql, [req.params.id], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ success: false, error: 'Record not found' });
      }
      res.status(200).json({ success: true, message: 'Record deleted successfully' });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
  