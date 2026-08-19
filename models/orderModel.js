const pool = require('../config/db');

const OrderModel = {
  // Crée une commande avec ses lignes (items) en une transaction
  async create({ tableId, items }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [orderResult] = await conn.query(
        'INSERT INTO orders (table_id, status) VALUES (?, ?)',
        [tableId, 'pending']
      );
      const orderId = orderResult.insertId;

      for (const item of items) {
        const [[menuItem]] = await conn.query(
          'SELECT price, is_available FROM menu_items WHERE id = ?',
          [item.menuItemId]
        );
        if (!menuItem) {
          throw new Error(`Plat introuvable (id: ${item.menuItemId})`);
        }
        if (!menuItem.is_available) {
          throw new Error(`Plat indisponible (id: ${item.menuItemId})`);
        }

        await conn.query(
          `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price)
           VALUES (?, ?, ?, ?)`,
          [orderId, item.menuItemId, item.quantity || 1, menuItem.price]
        );
      }

      await conn.query(
        "UPDATE restaurant_tables SET status = 'occupied' WHERE id = ?",
        [tableId]
      );

      await conn.commit();
      return this.findById(orderId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async findAll() {
    const [rows] = await pool.query(
      `SELECT o.*, t.table_number,
        (SELECT SUM(oi.quantity * oi.unit_price) FROM order_items oi WHERE oi.order_id = o.id) AS total
       FROM orders o
       JOIN restaurant_tables t ON t.id = o.table_id
       ORDER BY o.created_at DESC`
    );
    return rows;
  },

  async findById(id) {
    const [[order]] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) return null;

    const [items] = await pool.query(
      `SELECT oi.*, m.name AS menu_item_name
       FROM order_items oi
       JOIN menu_items m ON m.id = oi.menu_item_id
       WHERE oi.order_id = ?`,
      [id]
    );

    const total = items.reduce((sum, i) => sum + i.quantity * Number(i.unit_price), 0);

    return { ...order, items, total };
  },

  async updateStatus(id, status) {
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  }
};

module.exports = OrderModel;
