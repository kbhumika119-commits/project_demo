const express = require('express');
const router = express.Router();
const db = require('../config/db');

// CREATE - Add appointment
router.post('/', (req, res) => {
  try {
    const { patientName, phone, email, doctor, department, appointmentDate, message } = req.body;
    
    // Validation
    if (!patientName || !phone || !email || !doctor || !department || !appointmentDate) {
      return res.status(400).json({ 
        success: false, 
        error: 'All fields are required' 
      });
    }
    
    const sql = `
      INSERT INTO appointments (patientName, phone, email, doctor, department, appointmentDate, message, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
    `;
    
    db.run(sql, [patientName, phone, email, doctor, department, appointmentDate, message || ''], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      res.status(201).json({
        success: true,
        message: 'Appointment booked successfully',
        appointmentId: this.lastID
      });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// READ - Get all appointments
router.get('/', (req, res) => {
  try {
    const sql = 'SELECT * FROM appointments ORDER BY created_at DESC';
    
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

// READ - Get single appointment
router.get('/:id', (req, res) => {
  try {
    const sql = 'SELECT * FROM appointments WHERE id = ?';
    
    db.get(sql, [req.params.id], (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      if (!row) {
        return res.status(404).json({ success: false, error: 'Appointment not found' });
      }
      res.status(200).json({ success: true, data: row });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// UPDATE - Update appointment
router.put('/:id', (req, res) => {
  try {
    const { patientName, phone, email, doctor, department, appointmentDate, message, status } = req.body;
    
    if (!patientName || !phone || !email || !doctor || !department || !appointmentDate) {
      return res.status(400).json({ 
        success: false, 
        error: 'All fields are required' 
      });
    }
    
    const sql = `
      UPDATE appointments 
      SET patientName = ?, phone = ?, email = ?, doctor = ?, department = ?, appointmentDate = ?, message = ?, status = ?
      WHERE id = ?
    `;
    
    db.run(sql, [patientName, phone, email, doctor, department, appointmentDate, message || '', status || 'pending', req.params.id], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ success: false, error: 'Appointment not found' });
      }
      res.status(200).json({ success: true, message: 'Appointment updated successfully' });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE - Delete appointment
router.delete('/:id', (req, res) => {
  try {
    const sql = 'DELETE FROM appointments WHERE id = ?';
    
    db.run(sql, [req.params.id], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ success: false, error: 'Appointment not found' });
      }
      res.status(200).json({ success: true, message: 'Appointment deleted successfully' });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;