const express = require('express');
const db = require('../db');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Get all transactions for the authenticated user
router.get('/', (req, res) => {
  const userId = req.user.id;
  
  db.query(
    "SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC, created_at DESC",
    [userId],
    (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
    }
  );
});

// Get a specific transaction by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  
  db.query(
    "SELECT * FROM transactions WHERE id = ? AND user_id = ?",
    [id, userId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      if (results.length === 0) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json(results[0]);
    }
  );
});

// Add a new transaction
router.post('/', (req, res) => {
  const {
    title,
    amount,
    type,
    category,
    payment_method,
    notes,
    transaction_date
  } = req.body;
  
  const userId = req.user.id;
  
  // Validation
  if (!title || !amount || !type || !transaction_date) {
    return res.status(400).json({ 
      error: "Missing required fields: title, amount, type, and transaction_date are required" 
    });
  }
  
  if (!['income', 'expense', 'transfer'].includes(type)) {
    return res.status(400).json({ 
      error: "Invalid type. Must be 'income', 'expense', or 'transfer'" 
    });
  }
  
  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ 
      error: "Amount must be a positive number" 
    });
  }
  
  db.query(
    `INSERT INTO transactions 
     (user_id, title, amount, type, category, payment_method, notes, transaction_date) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, title, amount, type, category || null, payment_method || null, notes || null, transaction_date],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      res.status(201).json({ 
        message: "Transaction added successfully", 
        id: result.insertId 
      });
    }
  );
});

// Update a transaction
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const {
    title,
    amount,
    type,
    category,
    payment_method,
    notes,
    transaction_date
  } = req.body;
  
  // Validation
  if (type && !['income', 'expense', 'transfer'].includes(type)) {
    return res.status(400).json({ 
      error: "Invalid type. Must be 'income', 'expense', or 'transfer'" 
    });
  }
  
  if (amount && (isNaN(amount) || amount <= 0)) {
    return res.status(400).json({ 
      error: "Amount must be a positive number" 
    });
  }
  
  // Build dynamic update query
  const updateFields = [];
  const updateValues = [];
  
  if (title !== undefined) {
    updateFields.push('title = ?');
    updateValues.push(title);
  }
  if (amount !== undefined) {
    updateFields.push('amount = ?');
    updateValues.push(amount);
  }
  if (type !== undefined) {
    updateFields.push('type = ?');
    updateValues.push(type);
  }
  if (category !== undefined) {
    updateFields.push('category = ?');
    updateValues.push(category);
  }
  if (payment_method !== undefined) {
    updateFields.push('payment_method = ?');
    updateValues.push(payment_method);
  }
  if (notes !== undefined) {
    updateFields.push('notes = ?');
    updateValues.push(notes);
  }
  if (transaction_date !== undefined) {
    updateFields.push('transaction_date = ?');
    updateValues.push(transaction_date);
  }
  
  if (updateFields.length === 0) {
    return res.status(400).json({ error: "No fields to update" });
  }
  
  updateValues.push(id, userId);
  
  db.query(
    `UPDATE transactions SET ${updateFields.join(', ')} 
     WHERE id = ? AND user_id = ?`,
    updateValues,
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json({ message: "Transaction updated successfully" });
    }
  );
});

// Delete a transaction
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  
  db.query(
    "DELETE FROM transactions WHERE id = ? AND user_id = ?",
    [id, userId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      res.json({ message: "Transaction deleted successfully" });
    }
  );
});

// Get transactions by type
router.get('/type/:type', (req, res) => {
  const { type } = req.params;
  const userId = req.user.id;
  
  if (!['income', 'expense', 'transfer'].includes(type)) {
    return res.status(400).json({ 
      error: "Invalid type. Must be 'income', 'expense', or 'transfer'" 
    });
  }
  
  db.query(
    "SELECT * FROM transactions WHERE user_id = ? AND type = ? ORDER BY transaction_date DESC, created_at DESC",
    [userId, type],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      res.json(results);
    }
  );
});

// Get transactions by date range
router.get('/date/:startDate/:endDate', (req, res) => {
  const { startDate, endDate } = req.params;
  const userId = req.user.id;
  
  db.query(
    "SELECT * FROM transactions WHERE user_id = ? AND transaction_date BETWEEN ? AND ? ORDER BY transaction_date DESC, created_at DESC",
    [userId, startDate, endDate],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: "Database error" });
      }
      res.json(results);
    }
  );
});

module.exports = router;
