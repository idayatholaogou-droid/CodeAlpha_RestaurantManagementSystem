const pool = require('../config/db');

const ReservationModel = {
  async create({ tableId, customerName, customerPhone, reservationDate, reservationTime, partySize }) {
    const [result] = await pool.query(
      `INSERT INTO reservations (table_id, customer_name, customer_phone, reservation_date, reservation_time, party_size)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [tableId, customerName, customerPhone || null, reservationDate, reservationTime, partySize || 1]
    );
    return this.findById(result.insertId);
  },

  async findAll() {
    const [rows] = await pool.query(
      `SELECT r.*, t.table_number
       FROM reservations r
       JOIN restaurant_tables t ON t.id = r.table_id
       ORDER BY r.reservation_date, r.reservation_time`
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query('SELECT * FROM reservations WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async updateStatus(id, status) {
    await pool.query('UPDATE reservations SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  },

  async remove(id) {
    await pool.query('DELETE FROM reservations WHERE id = ?', [id]);
  }
};

module.exports = ReservationModel;
