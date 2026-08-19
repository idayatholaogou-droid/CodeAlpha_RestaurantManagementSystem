const pool = require('../config/db');

const InventoryModel = {
  async create({ ingredientName, quantity, unit, lowStockThreshold }) {
    const [result] = await pool.query(
      `INSERT INTO inventory (ingredient_name, quantity, unit, low_stock_threshold)
       VALUES (?, ?, ?, ?)`,
      [ingredientName, quantity || 0, unit || 'unité', lowStockThreshold || 5]
    );
    return this.findById(result.insertId);
  },

  async findAll() {
    const [rows] = await pool.query('SELECT * FROM inventory ORDER BY ingredient_name');
    return rows;
  },

  async findLowStock() {
    const [rows] = await pool.query(
      'SELECT * FROM inventory WHERE quantity <= low_stock_threshold ORDER BY quantity ASC'
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM inventory WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async updateQuantity(id, quantity) {
    await pool.query('UPDATE inventory SET quantity = ? WHERE id = ?', [quantity, id]);
    return this.findById(id);
  },

  async remove(id) {
    await pool.query('DELETE FROM inventory WHERE id = ?', [id]);
  }
};

module.exports = InventoryModel;
