# Task Management REST API

A backend REST API for managing users, tasks, and categories.

The project was developed with Node.js, Express, MongoDB, and Mongoose and demonstrates CRUD operations, REST API development, password hashing, JWT authentication, route protection, and database modeling.

## Features

-   User creation and management
-   User login with JWT authentication
-   Password hashing using bcrypt
-   Create, read, update, and delete tasks
-   Task status and due-date management
-   Create, read, update, and delete categories
-   Protected task and category routes
-   MongoDB integration using Mongoose
-   RESTful routing with Express
-   Server health-check endpoint

## Technologies

-   Node.js
-   Express.js
-   JavaScript
-   MongoDB
-   Mongoose
-   JSON Web Token (JWT)
-   bcrypt

## Project Structure

```text
.
├── models/
│   ├── Category.js
│   ├── Task.js
│   └── User.js
│
├── routes/
│   ├── categories.js
│   ├── tasks.js
│   └── users.js
│
├── db.js
├── index.js
├── resetDB.js
├── package.json
└── README.md
```

## Task Model

A task contains the following fields:

-   `title`
-   `description`
-   `status`
-   `dueDate`

Supported task statuses:

-   `Pending`
-   `InProgress`
-   `Completed`

## Server

The application runs locally on:

```text
http://localhost:5001
```

## Health Check

### GET `/ping`

Checks whether the server is running.

Example response:

```text
Pong!
```

## User Endpoints

### GET `/users`

Get all users.

Passwords are excluded from the returned user data.

### GET `/users/:id`

Get a specific user by ID.

### POST `/users`

Create a new user.

Example request body:

```json
{
    "username": "exampleUser",
    "email": "user@example.com",
    "password": "password123"
}
```

The password is hashed using bcrypt before being stored.

### POST `/users/login`

Authenticate a user and generate a JWT.

Example request body:

```json
{
    "email": "user@example.com",
    "password": "password123"
}
```

A successful login returns a JWT that expires after one hour.

### POST `/users/whoami`

Decode a JWT and return the associated user ID.

### PUT `/users/:id`

Update an existing user.

### PATCH `/users/:id/email`

Update a user's email address.

### DELETE `/users/:id`

Delete a user.

## Task Endpoints

Task routes use JWT authentication.

### GET `/tasks`

Get all tasks.

### GET `/tasks/:id`

Get a specific task by ID.

### POST `/tasks`

Create a new task.

Example request body:

```json
{
    "title": "Complete project",
    "description": "Finish the REST API project",
    "status": "Pending",
    "dueDate": "2026-08-30"
}
```

### PUT `/tasks/:id`

Update an existing task.

### PATCH `/tasks/:id/title`

Update only the title of a task.

### DELETE `/tasks/:id`

Delete a task.

## Category Endpoints

Category routes use JWT authentication.

### GET `/categories`

Get all categories.

### GET `/categories/:id`

Get a specific category by ID.

### POST `/categories`

Create a new category.

Example request body:

```json
{
    "name": "Development",
    "description": "Software development tasks"
}
```

### PUT `/categories/:id`

Update an existing category.

### PATCH `/categories/:id/name`

Update the name of a category.

### DELETE `/categories/:id`

Delete a category.

## Authentication

Protected routes expect a JWT in the `Authorization` request header.

Example:

```text
Authorization: Bearer <your-jwt-token>
```

User routes (`GET`, `PUT`, `PATCH`, `DELETE` on `/users`) are also protected. Users can only update or delete their own account (`403` otherwise). Registration (`POST /users`) and login stay public.

## Installation

Clone the repository:

```bash
git clone https://github.com/adisasportas/task-management-api.git
```

Navigate to the project:

```bash
cd task-management-api
```

Install the dependencies:

```bash
npm install
```

Set environment variables (`JWT_SECRET` is required; the others have defaults):

```bash
export JWT_SECRET=change-me
export MONGO_URL=mongodb://localhost:27017   # optional
export PORT=5001                             # optional
```

Seed sample data (optional):

```bash
npm run resetDB
```

Start the server:

```bash
npm start
```

## Testing

Automated tests (no database needed):

```bash
npm test
```

The API can also be tested manually using tools such as:

-   Postman
-   Insomnia
-   cURL

For protected routes, first obtain a JWT and include it in the `Authorization` header.

## What This Project Demonstrates

-   Backend development with Node.js and Express
-   REST API design
-   CRUD operations
-   MongoDB and Mongoose
-   Schema-based data modeling
-   JWT authentication
-   Password hashing with bcrypt
-   Protected routes
-   Async/await
-   HTTP request handling and status codes

## Author

**Adi Sasportas**

Practical Software Engineer focused on Java and Full-Stack Development.
