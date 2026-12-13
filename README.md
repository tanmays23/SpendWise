# SpendWise 💸

**An AI-powered personal expense tracking and financial insights platform.**

SpendWise is a full-stack application designed to help users track expenses, manage budgets, visualize spending patterns, and gain insights into their financial habits using AI.

The project is being developed as a hands-on learning experience covering backend development, database management, AI integration, frontend development, and cloud deployment.

## 🚀 Project Status

**Currently in development.**

The backend foundation is implemented, with PostgreSQL database integration and complete expense CRUD operations through a REST API.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| API | REST API |
| Frontend | React, Vite *(planned)* |
| AI Service | Python, FastAPI *(planned)* |
| AI Integration | LangChain / LangGraph *(planned)* |
| Deployment | Docker, AWS *(planned)* |

## ✅ Implemented Features

- RESTful API using Node.js and Express.js.
- Create, retrieve, update, and delete expenses.
- Input validation for expense data.
- PostgreSQL database integration.
- Prisma ORM for database operations.
- Persistent expense storage.
- HTTP status codes and error handling for API operations.

## 📌 Planned Features

- User registration and authentication using JWT.
- User-specific expense management.
- Expense categorization.
- Monthly budget management.
- Interactive financial dashboard.
- Spending analytics and visualizations.
- AI-powered expense categorization.
- AI-generated financial insights.
- Conversational financial assistant.
- Receipt upload and processing.
- Docker-based deployment.
- AWS cloud deployment and CI/CD.

## 📂 Project Structure

```text
SpendWise/
│
├── backend-node/
│   ├── prisma/
│   │   └── migrations/
│   ├── server.js
│   ├── db.js
│   ├── package.json
│   └── .env
│
├── frontend/
│
├── ai-service/
│
├── deploy/
│
├── .github/
│   └── workflows/
│
├── .gitignore
├── NOTES.md
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/tanmays23/SpendWise.git
cd SpendWise
```

### 2. Navigate to the backend

```bash
cd backend-node
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file inside `backend-node/`:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/spendwise?schema=public"
```

Replace the credentials with your local PostgreSQL configuration.

### 5. Run database migrations

```bash
npx prisma migrate dev
npx prisma generate
```

### 6. Start the backend server

```bash
node server.js
```

The API runs at:

`http://localhost:3000`

## 🔗 API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/api/expenses` | Retrieve all expenses |
| GET | `/api/expenses/:id` | Retrieve expense by ID |
| POST | `/api/expenses` | Create a new expense |
| PUT | `/api/expenses/:id` | Fully update an expense |
| PATCH | `/api/expenses/:id` | Partially update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

### Example Expense Object

```json
{
  "title": "Lunch",
  "amount": 250,
  "category": "Food"
}
```

## 🎯 Project Objectives

- Build a scalable full-stack application.
- Develop practical backend engineering skills.
- Understand database design and ORM integration.
- Integrate AI into real-world financial workflows.
- Gain experience with cloud infrastructure and deployment.

## 👨‍💻 Author

**Tanmay Salunkhe**

B.Tech – Computer Science and Engineering

GitHub: [@tanmays23](https://github.com/tanmays23)

---

*SpendWise — Track smarter. Spend better.*
