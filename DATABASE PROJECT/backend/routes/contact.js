const express = require('express');
const router = express.Router();
const db = require('../config/db');

// CREATE - Send contact message
router.post('/', (req, res) => {
  try {
    const { name, email, phone, message } = req.body;
    
    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, email, and message are required' 
      });
    }
    
    const sql = `
      INSERT INTO contact_messages (name, email, phone, message, status)
      VALUES (?, ?, ?, ?, 'new')
    `;
    
    db.run(sql, [name, email, phone || null, message], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      res.status(201).json({
        success: true,
        message: 'Your message has been sent successfully!',
        messageId: this.lastID
      });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// READ - Get all messages
router.get('/', (req, res) => {
  try {
    const sql = 'SELECT * FROM contact_messages ORDER BY created_at DESC';
    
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

// READ - Get single message
router.get('/:id', (req, res) => {
  try {
    const sql = 'SELECT * FROM contact_messages WHERE id = ?';
    
    db.get(sql, [req.params.id], (err, row) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      if (!row) {
        return res.status(404).json({ success: false, error: 'Message not found' });
      }
      res.status(200).json({ success: true, data: row });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE - Delete message
router.delete('/:id', (req, res) => {
  try {
    const sql = 'DELETE FROM contact_messages WHERE id = ?';
    
    db.run(sql, [req.params.id], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ success: false, error: 'Message not found' });
      }
      res.status(200).json({ success: true, message: 'Message deleted successfully' });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;