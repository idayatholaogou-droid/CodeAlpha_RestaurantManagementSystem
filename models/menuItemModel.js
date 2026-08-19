const pool = require('../config/db');

const MenuItemModel = {
  async create({ name, description, category, price, isAvailable = true }) {
    const [result] = await pool.query(
      `INSERT INTO menu_items (name, description, category, price, is_available)
       VALUES (?, ?, ?, ?, ?)`,
      [name, description || null, category || 'Général', price, isAvailable]
    );
    return this.findById(result.insertId);
  },

  async findAll({ onlyAvailable = false } = {}) {
    const sql = onlyAvailable
      ? 'SELECT * FROM menu_items WHERE is_available = TRUE ORDER BY category, name'
      : 'SELECT * FROM menu_items ORDER BY category, name';
    const [rows] = await pool.query(sql);
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async update(id, { name, description, category, price, isAvailable }) {
    await pool.query(
      `UPDATE menu_items
       SET name = ?, description = ?, category = ?, price = ?, is_available = ?
       WHERE id = ?`,
      [name, description, category, price, isAvailable, id]
    );
    return this.findById(id);
  },

  async remove(id) {
    await pool.query('DELETE FROM menu_items WHERE id = ?', [id]);
  }
};

module.exports = MenuItemModel;
