const ReservationModel = require('../models/reservationModel');
const TableModel = require('../models/tableModel');

const reservationController = {
  // POST /api/reservations (public)
  async create(req, res) {
    try {
      const { tableId, customerName, customerPhone, reservationDate, reservationTime, partySize } = req.body;

      if (!tableId || !customerName || !reservationDate || !reservationTime) {
        return res.status(400).json({
          error: 'tableId, customerName, reservationDate et reservationTime sont requis.'
        });
      }

      const table = await TableModel.findById(tableId);
      if (!table) return res.status(404).json({ error: 'Table introuvable.' });

      const reservation = await ReservationModel.create({
        tableId, customerName, customerPhone, reservationDate, reservationTime, partySize
      });

      await TableModel.updateStatus(tableId, 'reserved');

      return res.status(201).json(reservation);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // GET /api/admin/reservations
  async list(req, res) {
    try {
      const reservations = await ReservationModel.findAll();
      return res.json(reservations);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // PUT /api/admin/reservations/:id/status
  async updateStatus(req, res) {
    try {
      const { status } = req.body;
      const valid = ['pending', 'confirmed', 'cancelled', 'completed'];
      if (!valid.includes(status)) {
        return res.status(400).json({ error: `status doit être l'un de : ${valid.join(', ')}` });
      }
      const reservation = await ReservationModel.updateStatus(req.params.id, status);
      return res.json(reservation);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  },

  // DELETE /api/admin/reservations/:id
  async remove(req, res) {
    try {
      await ReservationModel.remove(req.params.id);
      return res.json({ message: 'Réservation supprimée.' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur serveur.' });
    }
  }
};

module.exports = reservationController;
