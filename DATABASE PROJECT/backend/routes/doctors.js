const express = require('express');
const router = express.Router();
const db = require('../config/db');

// READ - Get all doctors
router.get('/', (req, res) => {
  try {
    const sql = 'SELECT * FROM doctors';
    
    db.all(sql, [], (err, rows) => {
      if (err) {
        return res.status(500).json({ success: false, error: err.message });
      }
      res.status(200).json({ success: true, data: rows });
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;