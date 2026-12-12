# Job Portal Backend

A REST API backend for a Job Portal application built with Node.js, Express.js, and MongoDB.

## Features

- User registration and login
- JWT-based authentication
- Role-based user accounts: jobseeker, employer, and admin
- Create, view, update, and delete jobs
- Job ownership authorization
- Apply for jobs with a cover letter
- Prevent duplicate applications
- View personal job applications
- Employers can view applicants for their jobs
- Employers can update application status
- Input validation and authorization checks

## Technology Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- dotenv
- Thunder Client for API testing

## Project Structure

```text
job-portal-backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   └── applicationController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Job.js
│   │   └── Application.js
│   └── routes/
│       ├── authRoutes.js
│       ├── jobRoutes.js
│       └── applicationRoutes.js
├── .env
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

Replace the example values with your own credentials. Never commit `.env` to GitHub.

### 3. Start the server

Development mode:

```bash
npm run dev
```

Or run directly:

```bash
node server.js
```

The API runs at:

`http://localhost:5000`

## API Endpoints

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in and obtain a JWT |

### Jobs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/jobs` | View all jobs |
| GET | `/api/jobs/:id` | View one job |
| POST | `/api/jobs` | Create a job |
| PUT | `/api/jobs/:id` | Replace/update a job |
| PATCH | `/api/jobs/:id` | Partially update a job |
| DELETE | `/api/jobs/:id` | Delete a job |

Creating, updating, and deleting jobs require authentication. Only the job owner should be allowed to update or delete their job.

### Applications

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/applications/:jobId` | Apply for a job |
| GET | `/api/applications/my` | View my applications |
| GET | `/api/applications/job/:jobId` | Employer views applicants |
| PATCH | `/api/applications/:applicationId/status` | Update application status |

Application status values:

- Pending
- Reviewed
- Shortlisted
- Accepted
- Rejected

Only the employer who owns the associated job should be allowed to view its applicants or update their application statuses.

## Authentication

For protected endpoints, use the `Authorization` header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

In Thunder Client, select **Auth → Bearer** and enter the token returned by the login endpoint.

## Testing

Test endpoints using Thunder Client or another REST API client.

Recommended checks:

1. Register a user and log in.
2. Create a job as an employer.
3. View all jobs and a single job.
4. Apply as a different jobseeker.
5. View the jobseeker's applications.
6. View applicants as the job owner.
7. Update an application status as the job owner.
8. Verify invalid status values are rejected.
9. Verify jobseekers cannot update application statuses.
10. Verify one employer cannot modify another employer's job.
11. Verify protected endpoints reject requests without a valid token.

## Security

- Store passwords as hashes, never as plain text.
- Keep `.env` and JWT secrets private.
- Use a strong, randomly generated `JWT_SECRET`.
- Never commit credentials or tokens to version control.
- Validate request data and enforce authorization on protected operations.

## Future Improvements

- Frontend using React
- Search and filtering for jobs
- Pagination
- Resume upload
- Email notifications
- Admin dashboard
- Automated API tests

## License

This project was developed for learning and educational purposes.