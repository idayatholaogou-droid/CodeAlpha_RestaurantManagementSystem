Task 3 — Restaurant Management System
Backend Node.js/Express + MySQL, avec authentification admin (`express-session` + `bcrypt`), réalisé pour l'internship CodeAlpha.
Fonctionnalités
Menu : CRUD complet des plats (nom, description, catégorie, prix, disponibilité)
Tables : gestion des tables du restaurant et de leur statut (`available`, `reserved`, `occupied`)
Réservations : prise de réservation publique (met automatiquement la table en `reserved`), gestion du statut côté admin
Commandes : création de commande liée à une table avec plusieurs plats (transaction MySQL), suivi du statut (`pending` → `preparing` → `served` → `paid`)
Inventaire (bonus) : suivi des ingrédients en stock avec seuil d'alerte de stock bas
Routes principales
Publiques
Méthode	Route	Description
GET	`/api/menu`	Liste des plats disponibles
GET	`/api/tables`	Liste des tables
POST	`/api/reservations`	Réserver une table
POST	`/api/orders`	Passer une commande `{tableId, items:[{menuItemId, quantity}]}`
Admin (`/api/admin`, protégées par session)
Méthode	Route	Description
POST	`/api/admin/register` / `/login` / `/logout`	Auth admin
GET/POST/PUT/DELETE	`/api/admin/menu`	Gestion complète du menu
POST/PUT/DELETE	`/api/admin/tables`	Gestion des tables
GET/PUT/DELETE	`/api/admin/reservations`	Gestion des réservations
GET/PUT	`/api/admin/orders`	Suivi et mise à jour des commandes
GET/POST/PUT/DELETE	`/api/admin/inventory`	Gestion de l'inventaire
GET	`/api/admin/inventory/low-stock`	Ingrédients en stock bas
Installation
```bash
npm install
copy .env.example .env
# Renseigner DB_* et SESSION_SECRET dans .env
mysql -u root -p < sql/schema.sql
npm run dev
```
Exemple : passer une commande
```bash
curl -X POST http://localhost:3002/api/orders \
  -H "Content-Type: application/json" \
  -d '{"tableId": 1, "items": [{"menuItemId": 2, "quantity": 3}]}'
```
Tests effectués
Testé en local avec WAMP64 (MySQL via phpMyAdmin) et Node.js, via `curl` (CMD Windows).
1. Créer un compte admin et se connecter
```bash
curl -X POST http://localhost:3002/api/admin/register -H "Content-Type: application/json" -d "{\"name\":\"Hidayath\",\"email\":\"hidayath@test.com\",\"password\":\"test1234\"}"
curl -X POST http://localhost:3002/api/admin/login -H "Content-Type: application/json" -d "{\"email\":\"hidayath@test.com\",\"password\":\"test1234\"}" -c cookies.txt
```
2. Ajouter un plat au menu (protégé)
```bash
curl -X POST http://localhost:3002/api/admin/menu -H "Content-Type: application/json" -d "{\"name\":\"Poulet Braise\",\"description\":\"Servi avec attieke\",\"category\":\"Plats\",\"price\":2500}" -b cookies.txt
```
```json
{"id":1,"name":"Poulet Braise","description":"Servi avec attieke","category":"Plats","price":"2500.00","is_available":1,"created_at":"2026-08-19T13:03:26.000Z"}
```
3. Ajouter une table (protégé)
```bash
curl -X POST http://localhost:3002/api/admin/tables -H "Content-Type: application/json" -d "{\"tableNumber\":1,\"capacity\":4}" -b cookies.txt
```
```json
{"id":1,"table_number":1,"capacity":4,"status":"available"}
```
4. Voir le menu public
```bash
curl http://localhost:3002/api/menu
```
```json
[{"id":1,"name":"Poulet Braise","description":"Servi avec attieke","category":"Plats","price":"2500.00","is_available":1,"created_at":"2026-08-19T13:03:26.000Z"}]
```
5. Passer une commande (public)
```bash
curl -X POST http://localhost:3002/api/orders -H "Content-Type: application/json" -d "{\"tableId\":1,\"items\":[{\"menuItemId\":1,\"quantity\":2}]}"
```
```json
{"id":1,"table_id":1,"status":"pending","created_at":"2026-08-19T13:04:11.000Z","items":[{"id":1,"order_id":1,"menu_item_id":1,"quantity":2,"unit_price":"2500.00","menu_item_name":"Poulet Braise"}],"total":5000}
```
6. Consulter toutes les commandes (admin)
```bash
curl http://localhost:3002/api/admin/orders -b cookies.txt
```
```json
[{"id":1,"table_id":1,"status":"pending","created_at":"2026-08-19T13:04:11.000Z","table_number":1,"total":"5000.00"}]
```
Le total de la commande (5000 = 2 × 2500 FCFA) confirme que le calcul et la transaction MySQL (commande + lignes de commande) fonctionnent correctement.
Structure
```
task3-restaurant-management/
config/db.js
controllers/{authController,menuItemController,tableController,reservationController,orderController,inventoryController}.js
 middleware/authMiddleware.js
 models/{adminModel,menuItemModel,tableModel,reservationModel,orderModel,inventoryModel}.js
routes/{authRoutes,restaurantRoutes}.js
sql/schema.sql
 server.js
 .env.example
 package.json
```
Note
La création de commande utilise une transaction MySQL (`beginTransaction`/`commit`/`rollback`) pour garantir la cohérence entre la commande et ses lignes de commande.