# AgileFlow – Agile Project Management Tool

AgileFlow is a full-stack Agile Project Management application designed for small teams of 3–10 members. It helps teams organize projects, manage user stories, assign tasks, track progress, and receive deadline reminders through a simple dashboard.
##  Live Demo

**Live Application:** https://agile-flow-alpha.vercel.app/

**GitHub Repository:** https://github.com/sowmya1405/AgileFlow

**Swagger API Documentation:** https://agileflow-api.onrender.com/api-docs

## 1. Project Overview

AgileFlow follows a hierarchical project structure:

**Project → User Story → Task**

Team members can collaborate on projects, organize work into user stories, assign tasks, set priorities and due dates, and monitor progress.

## 2. Features

- User registration and login with JWT authentication.
- Create, view, update, and delete projects.
- Create and manage user stories within projects.
- Create and manage tasks within user stories.
- Assign tasks to project members.
- Track task status and priority.
- Manage project members and roles.
- View notifications and mark them as read.
- Automatically generate reminders for upcoming and overdue tasks.
- API documentation using Swagger UI.

## 3. Technology Stack

### Frontend
- React.js
- Vite
- Axios
- React Router
- Lucide React

### Backend
- Node.js
- Express.js
- Prisma ORM
- JWT Authentication
- bcryptjs
- node-cron

### Database
- SQLite

### API Documentation
- Swagger UI
- swagger-jsdoc

## 4. System Architecture

AgileFlow follows a client-server architecture.

1. The React frontend provides the user interface.
2. Axios sends HTTP requests to the Express backend.
3. Express routes handle incoming API requests.
4. Controllers implement application logic.
5. Prisma ORM communicates with the SQLite database.
6. JWT middleware protects authenticated routes.
7. A scheduled background worker checks task deadlines and creates notifications.

## 5. Database Design

The application uses the following main models:

| Model | Purpose |
|---|---|
| User | Stores user account information and roles. |
| Project | Stores project details and owner information. |
| ProjectMember | Connects users with projects and their roles. |
| UserStory | Stores user stories belonging to projects. |
| Task | Stores tasks belonging to user stories. |
| Notification | Stores reminders and notifications for users. |

### Relationships

- One user can own multiple projects.
- A project can have multiple members.
- A project can contain multiple user stories.
- A user story can contain multiple tasks.
- A task can be assigned to a user.
- A user can receive multiple notifications.

## 6. Project Structure

```text
agile-project-management/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── workers/
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

## 7. Installation and Setup

### Prerequisites

- Node.js
- npm
- Git

### Step 1: Clone the repository

```bash
git clone <your-github-repository-url>
cd agile-project-management
```

### Step 2: Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the environment variables:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_secure_random_secret"
PORT=5000
```

Generate Prisma Client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate deploy
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### Step 3: Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 8. API Documentation

Swagger UI provides interactive API documentation.

After starting the backend, open:

`http://localhost:5000/api-docs`

Main API groups:

| API Group | Purpose |
|---|---|
| `/api/auth` | Registration, login, and profile |
| `/api/projects` | Project management |
| `/api/projects/:projectId/members` | Team member management |
| `/api/stories` | User story management |
| `/api/tasks` | Task management |
| `/api/notifications` | Notification management |

## 9. Background Workflow

AgileFlow uses `node-cron` to run a scheduled task reminder worker.

The worker executes every minute and:

1. Finds incomplete tasks due within the next 24 hours.
2. Finds overdue incomplete tasks.
3. Identifies the assigned user or, if unassigned, the project owner.
4. Checks whether a matching notification already exists.
5. Creates a notification when one does not already exist.

### Error Handling

The worker uses a try-catch block to catch and log execution errors. If an execution fails, the next scheduled run provides another opportunity to process eligible tasks.

## 10. Authentication and Security

- Passwords are hashed using bcryptjs.
- JWT tokens are used for authentication.
- Protected routes verify authentication tokens.
- Project access is restricted to owners and project members.
- Only project owners can update or delete projects.
- Team management operations enforce role-based permissions.
- Task assignments are restricted to users belonging to the project.
- Environment variables are used for sensitive configuration.
- Database files and environment files are excluded from Git using `.gitignore`.

## 11. Design Decisions and Trade-offs

| Decision | Reason |
|---|---|
| React and Vite | Provides a responsive and fast frontend development experience. |
| Express.js | Keeps backend API development lightweight and straightforward. |
| SQLite | Simple persistent storage suitable for a small-team assignment. |
| Prisma ORM | Simplifies database operations and schema management. |
| JWT | Provides token-based authentication. |
| node-cron | Supports scheduled background reminder processing without requiring a separate queue system. |

## 12. AI Usage Disclosure

AI tools were used as development assistance for understanding implementation approaches, troubleshooting errors, reviewing code, and improving documentation.

The application was implemented, tested, and reviewed as part of the project development process.

## 13. Future Improvements

- Real-time notifications using WebSockets.
- Kanban board with drag-and-drop functionality.
- Sprint planning and sprint reports.
- Advanced analytics and project progress charts.
- Email notifications.
- Automated backend testing.
- More granular permissions for project operations.

## 14. Conclusion

AgileFlow provides a simple project management solution for small teams. It combines project organization, user story management, task tracking, team collaboration, authentication, and scheduled deadline notifications in one full-stack application.
