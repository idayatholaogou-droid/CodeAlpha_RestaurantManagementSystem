const OrderModel = require('../models/orderModel');

const orderController = {
  // POST /api/orders (public - prise de commande en salle)
  async create(req, res) {
    try {
      const { tableId, items } = req.body;

      if (!tableId || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'tableId et items (tableau non vide) sont requis.' });
      }

      const order = await OrderModel.create({ tableId, items });
      return res.status(201).json(order);
    } catch (err) {
      console.error(err);
      return res.status(400).json({ error: err.message || 'Erreur lors de la création de la commande.' });
    }
  },

  // GET /api/admin/orders
  async list(req, res) {
    try {
      const orders = await OrderModel.findAll();
      return res.json(orders);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // GET /api/admin/orders/:id
  async getOne(req, res) {
    try {
      const order = await OrderModel.findById(req.params.id);
      if (!order) return res.status(404).json({ error: 'Commande introuvable.' });
      return res.json(order);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // PUT /api/admin/orders/:id/status
  async updateStatus(req, res) {
    try {
      const { status } = req.body;
      const valid = ['pending', 'preparing', 'served', 'paid', 'cancelled'];
      if (!valid.includes(status)) {
        return res.status(400).json({ error: `status doit être l'un de : ${valid.join(', ')}` });
      }
      const order = await OrderModel.updateStatus(req.params.id, status);
      return res.json(order);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  }
};

module.exports = orderController;
