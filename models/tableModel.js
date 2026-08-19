const pool = require('../config/db');

const TableModel = {
  async create({ tableNumber, capacity }) {
    const [result] = await pool.query(
      'INSERT INTO restaurant_tables (table_number, capacity) VALUES (?, ?)',
      [tableNumber, capacity || 2]
    );
    return this.findById(result.insertId);
  },

  async findAll() {
    const [rows] = await pool.query('SELECT * FROM restaurant_tables ORDER BY table_number');
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM restaurant_tables WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async updateStatus(id, status) {
    await pool.query('UPDATE restaurant_tables SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  },

  async remove(id) {
    await pool.query('DELETE FROM restaurant_tables WHERE id = ?', [id]);
  }
};

module.exports = TableModel;
