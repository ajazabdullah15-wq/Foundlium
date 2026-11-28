# Foundlium — Lost & Found Full-Stack Web Application

**Module:** LHPK6019 Full-Stack Development  
**Author:** Muhammad Abdullah Ajaz (`ajazabdullah15@gmail.com`)

Foundlium is a distributed full-stack Lost and Found community web application that helps users report missing belongings, list found items, verify ownership safely through structured claims, and connect in real time via WebSockets.

## Key Features
- **Home**: Platform overview, live statistics (lost, found, reunited), quick search, and latest reports.
- **Explore**: Search and filter lost/found items by report type (`All` / `Lost` / `Found`), category, and status, plus claim submission and owner edit/delete controls.
- **Report an Item**: Authenticated form to publish or update Lost and Found listings with validation.
- **Community**: Community noticeboard (full CRUD posts & replies) paired with a live Socket.IO real-time chat room and online user counter.
- **How It Works**: Four-step recovery workflow and public handover safety checklist.
- **My Claims**: Ownership verification workflow (Submit, Approve, Reject, Mark Returned, Withdraw).
- **Security**: User registration and login using `bcryptjs` password hashing, JWT authentication, protected routes, input sanitization, and Helmet HTTP headers.

## Technology Stack
- **Frontend**: React (JavaScript), HTML, CSS, React Router, Socket.IO Client (Vite)
- **Backend**: Node.js, Express, Socket.IO (WebSockets), Mongoose
- **Database**: MongoDB (Docker container in deployment; `mongodb-memory-server` supported for offline dev/testing)
- **Containers**: Docker & Docker Compose (`mongo`, `server`, `client` with Nginx reverse proxy)
- **Testing & CI/CD**: Jest, Supertest, Vitest, React Testing Library, ESLint, GitHub Actions

## Running with Docker (Recommended Distributed Setup)
```bash
docker compose up --build
```
- Frontend (Nginx + React): `http://localhost:3000`
- Backend API & WebSockets: `http://localhost:5000`
- MongoDB: `localhost:27017`

## Running Locally Without Docker
1. Start the backend (uses in-memory MongoDB with demo data if you do not have MongoDB installed locally):
```bash
cd server
npm install
npm run dev:memory
```
2. In a second terminal, start the React frontend:
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`. Demo credentials: `ajazabdullah15@gmail.com` / `password123`.

## Running Tests and Linter
```bash
# Backend static analysis and test suite (unit, integration, system + coverage)
cd server
npm run lint
npm run test:coverage

# Frontend static analysis, component tests, and production build
cd ../client
npm run lint
npm test
npm run build
```
