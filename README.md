# MaBoutique - Plateforme E-commerce

Plateforme e-commerce MVP complète avec **Spring Boot**, **React + TypeScript**, **PostgreSQL** et **JWT**.

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Backend | Java 21, Spring Boot 3.2, Spring Security, JWT, JPA |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS |
| Base de données | PostgreSQL 16 |
| Déploiement | Docker Compose |

## Fonctionnalités MVP

### Client
- Inscription / Connexion (JWT)
- Catalogue produits avec recherche, filtres et tri
- Détail produit avec gestion des quantités
- Panier (ajout, modification, suppression)
- Commande avec paiement à la livraison
- Historique et suivi des commandes
- Profil utilisateur

### Administrateur
- Dashboard (CA, commandes, clients, alertes stock)
- Gestion produits (CRUD + stock)
- Gestion catégories
- Gestion commandes (changement de statut)
- Liste clients
- Commissions (5% automatique par commande)

## Comptes de démonstration

| Rôle | Nom | Email | Mot de passe |
|------|-----|-------|--------------|
| **Admin** | Admin Boutique | admin@boutique.tn | admin123 |
| Client | Ahmed Ben Ali | client@boutique.tn | client123 |
| Client | Sara Trabelsi | sara@boutique.tn | client123 |
| Client | Mohamed Gharbi | mohamed@boutique.tn | client123 |
| Client | Amira Jebali | amira@boutique.tn | client123 |

> Les comptes demo sont cliquables sur la page de connexion.

## DevSecOps (TP1 → TP4)

Le projet inclut :
- Pipeline CI/CD : `.github/workflows/ci.yml` (Gitleaks, Maven, SonarCloud, Docker, Trivy)
- Monitoring : `monitoring/` (Prometheus + Grafana)
- Rapport détaillé : **[RAPPORT_DEVSECOPS.md](./RAPPORT_DEVSECOPS.md)**

## Démarrage rapide avec Docker

```bash
docker-compose up --build
```

- Frontend : http://localhost:3000
- Backend API : http://localhost:8080
- PostgreSQL : localhost:5432

## Démarrage en développement local

### 1. PostgreSQL

Créez une base `ecommerce` ou lancez uniquement la base :

```bash
docker-compose up postgres -d
```

### 2. Backend

Nécessite Maven (ou utilisez Docker pour le backend).

```bash
cd backend
mvn spring-boot:run
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend : http://localhost:5173 (proxy API vers :8080)

## Structure du projet

```
ecomerce/
├── backend/          # API REST Spring Boot
│   └── src/main/java/com/ecommerce/
│       ├── controller/
│       ├── service/
│       ├── repository/
│       ├── entity/
│       ├── dto/
│       ├── security/
│       └── config/
├── frontend/         # Application React
│   └── src/
│       ├── pages/
│       ├── admin/
│       ├── components/
│       ├── services/
│       └── context/
└── docker-compose.yml
```

## API REST principale

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | /api/auth/register | Inscription |
| POST | /api/auth/login | Connexion |
| GET | /api/products | Liste produits |
| GET | /api/categories | Catégories |
| GET | /api/cart | Panier |
| POST | /api/orders | Créer commande |
| GET | /api/admin/dashboard | Dashboard admin |

## Statuts de commande

`PENDING` → `CONFIRMED` → `PREPARING` → `SHIPPED` → `DELIVERED` (ou `CANCELLED`)

## Évolutions V2

- Paiement en ligne (carte, wallet)
- Notifications email/SMS
- Application mobile
- Multi-vendeurs / marketplace
- Coupons et promotions avancées
