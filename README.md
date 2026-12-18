# Internal Polling Management System

A full-stack web application that enables users to participate in online polls while allowing administrators to create, manage, and monitor polls and their results.

## Live Application

- **Frontend:** https://internal-polling-frontend.vercel.app
- **Backend API:** https://backend-internal-polling-management.onrender.com
- **Backend Health Check:** https://backend-internal-polling-management.onrender.com/api/health

## GitHub Repositories

- **Frontend:** https://github.com/pavithra-bs06/internal-polling-frontend
- **Backend:** https://github.com/pavithra-bs06/backend-internal-polling-management-system

## Project Overview

The Internal Polling Management System provides a secure and efficient platform for conducting online polls.

The application implements role-based access control with two types of users:

- **USER:** Can register, log in, view active polls, cast votes, and view personal voting history.
- **ADMIN:** Can create polls, manage existing polls, close or delete polls, and view dynamically calculated results.

The system uses JWT authentication and MongoDB for persistent data storage.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- React Router DOM
- Lucide React
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- Helmet
- CORS

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- MongoDB – Database

## Features

### User Features
- User registration and login.
- Secure authentication using JWT.
- View currently active polls.
- Participate in polls by selecting an option.
- One vote per user per poll.
- View personal voting history.
- Role-protected user dashboard.

### Administrator Features
- Secure administrator login.
- Create polls with multiple options.
- View and manage existing polls.
- Close active polls.
- Delete polls.
- View poll results and total votes.
- Dynamically calculate vote percentages.

### Security Features
- JWT-based authentication.
- Role-based authorization.
- Protected API routes.
- Password hashing.
- Unique database constraint to prevent duplicate votes.
- Environment variables for sensitive configuration.
- Revoked-token tracking during logout.

## Application Architecture

The application follows a client-server architecture.

1. React frontend provides the user interface.
2. Axios sends HTTP requests to the Express backend.
3. Express routes and middleware handle authentication and authorization.
4. Controllers implement application logic.
5. Mongoose models interact with MongoDB.
6. Poll results are calculated dynamically using stored vote records.

## User Roles and Permissions

| Feature | USER | ADMIN |
|---|---|---|
| Register | Yes | No public admin registration |
| Login | Yes | Yes |
| View active polls | Yes | Yes |
| Cast vote | Yes | No |
| View voting history | Yes | No |
| Create polls | No | Yes |
| Close polls | No | Yes |
| Delete polls | No | Yes |
| View poll results | No | Yes |

## API Endpoints

All API endpoints are prefixed with `/api`.

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/me` | Authenticated |
| POST | `/auth/logout` | Authenticated |

### Poll Management

| Method | Endpoint | Access |
|---|---|---|
| GET | `/polls` | Authenticated |
| POST | `/polls` | ADMIN |
| GET | `/polls/:id` | Authenticated |
| PATCH | `/polls/:id/close` | ADMIN |
| DELETE | `/polls/:id` | ADMIN |
| GET | `/polls/:id/results` | ADMIN |
| POST | `/polls/:id/vote` | USER |
| GET | `/polls/:id/my-vote` | USER |

### Voting History

| Method | Endpoint | Access |
|---|---|---|
| GET | `/votes/me` | USER |

### Health Check

| Method | Endpoint | Access |
|---|---|---|
| GET | `/health` | Public |

## Database Schema

The application uses MongoDB with Mongoose models.

### User Collection
Stores user information, including:
- Name
- Email
- Password hash
- Role (USER or ADMIN)
- Account status
- Last login timestamp

### Poll Collection
Stores poll information, including:
- Title
- Description
- Poll options
- Poll status
- Start and end dates
- Creator information
- Creation timestamp
- Soft-delete information

### Vote Collection
Stores voting information, including:
- Poll ID
- User ID
- Selected option ID
- Voting timestamp

A unique compound index on `pollId` and `userId` ensures that a user cannot vote more than once in the same poll.

### RevokedToken Collection
Stores revoked JWT identifiers to prevent logged-out tokens from being reused.

## Local Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB database
- Git
- VS Code or another code editor

### 1. Clone the repositories

Frontend:

```bash
git clone https://github.com/pavithra-bs06/internal-polling-frontend.git
cd internal-polling-frontend
npm install
```

Backend:

```bash
git clone https://github.com/pavithra-bs06/backend-internal-polling-management-system.git
cd backend-internal-polling-management-system
```

If the backend application is inside a `backend` subfolder, enter that folder before installing dependencies.

```bash
npm install
```

### 2. Configure environment variables

Create the required `.env` file in the backend application directory.

Configure the following variables using the names expected by the backend source code:

- `PORT`
- `MONGODB_URI` (use the database connection variable defined in `src/config/db.js`)
- `JWT_SECRET`
- `CLIENT_URL`

Do not commit secrets or database credentials to GitHub.

### 3. Configure frontend environment

Create a `.env` file in the frontend root directory:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Start the backend

Run the backend using its configured start command. For example:

```bash
npm start
```

### 5. Start the frontend

From the frontend project directory:

```bash
npm run dev
```

Open the local application at:

http://localhost:5173

## Testing

The application was tested for the following functionality:

- User registration and login.
- Authentication and session handling.
- Poll listing and voting.
- Prevention of duplicate votes.
- Voting history.
- Administrator login.
- Poll creation and management.
- Dynamic result calculation.
- Role-based route protection.
- Frontend-backend integration.

## Deployment

The frontend is deployed using Vercel, while the backend is deployed using Render.

The frontend communicates with the deployed backend through the configured API base URL and environment variables.

## Conclusion

The Internal Polling Management System provides a secure and reliable solution for online polling. It demonstrates full-stack development, REST API integration, database management, JWT authentication, role-based access control, and deployment of a web application.

The system enforces voting constraints at the backend level and dynamically calculates poll results using persistent database records.