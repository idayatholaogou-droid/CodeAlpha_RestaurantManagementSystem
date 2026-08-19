const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');

const menuItemController = require('../controllers/menuItemController');
const tableController = require('../controllers/tableController');
const reservationController = require('../controllers/reservationController');
const orderController = require('../controllers/orderController');
const inventoryController = require('../controllers/inventoryController');

// ---- Routes publiques (clients) ----
router.get('/menu', menuItemController.listPublic);
router.get('/tables', tableController.list);
router.post('/reservations', reservationController.create);
router.post('/orders', orderController.create);

// ---- Routes admin (protégées) ----

// Menu
router.get('/admin/menu', requireAuth, menuItemController.listAdmin);
router.post('/admin/menu', requireAuth, menuItemController.create);
router.put('/admin/menu/:id', requireAuth, menuItemController.update);
router.delete('/admin/menu/:id', requireAuth, menuItemController.remove);

// Tables
router.post('/admin/tables', requireAuth, tableController.create);
router.put('/admin/tables/:id/status', requireAuth, tableController.updateStatus);
router.delete('/admin/tables/:id', requireAuth, tableController.remove);

// Réservations
router.get('/admin/reservations', requireAuth, reservationController.list);
router.put('/admin/reservations/:id/status', requireAuth, reservationController.updateStatus);
router.delete('/admin/reservations/:id', requireAuth, reservationController.remove);

// Commandes
router.get('/admin/orders', requireAuth, orderController.list);
router.get('/admin/orders/:id', requireAuth, orderController.getOne);
router.put('/admin/orders/:id/status', requireAuth, orderController.updateStatus);

// Inventaire
router.get('/admin/inventory', requireAuth, inventoryController.list);
router.get('/admin/inventory/low-stock', requireAuth, inventoryController.lowStock);
router.post('/admin/inventory', requireAuth, inventoryController.create);
router.put('/admin/inventory/:id', requireAuth, inventoryController.updateQuantity);
router.delete('/admin/inventory/:id', requireAuth, inventoryController.remove);

module.exports = router;
