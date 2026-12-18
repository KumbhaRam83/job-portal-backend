# Job Portal Backend

## Live Demo

- [Live Backend](https://job-portal-backend-4chx.onrender.com)
- [View All Jobs](https://job-portal-backend-4chx.onrender.com/api/jobs)

## Base URL

https://job-portal-backend-4chx.onrender.com

A REST API for posting jobs, applying for openings and reviewing candidates. Employers manage their own listings. Jobseekers can track each application even after the employer removes the listing.

Built with Node.js, Express 5, MongoDB Atlas and Mongoose. The API uses JWT bearer tokens for authentication and bcryptjs for password hashing.

## Run locally

Use Node.js 24 and npm. In MongoDB Atlas, create a database user and allow your development machine's current public IP in the project's IP access list.

1. Open a terminal in the folder containing `server.js`. Install the dependencies from the lockfile.

   ~~~bash
   npm ci
   ~~~

2. Generate a private signing secret locally.

   ~~~bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ~~~

3. Create `.env` beside `server.js`. Replace both placeholders with your own values. Keep this file out of Git.

   ~~~dotenv
   PORT=5000
   MONGO_URI=<Atlas connection string including the database name>
   JWT_SECRET=<generated secret>
   NODE_ENV=development
   ~~~

   For local browser testing, leave `FRONTEND_URL` unset to allow both `http://localhost:5500` and `http://127.0.0.1:5500`. Setting it replaces those defaults with one frontend origin, for example `https://jobs.example.com`. Omit the trailing slash.

4. Start the development server with automatic restarts.

   ~~~bash
   npm run dev
   ~~~

   Use `npm start` to run without Nodemon. The server starts listening after the initial database connection succeeds.

5. Open `http://localhost:5000/`. The expected response is `Job Portal Backend is running!`

## API reference

**Local base URL** — `http://localhost:5000`

Send JSON bodies with `Content-Type: application/json`. For protected requests, use the token returned by login.

~~~http
Authorization: Bearer <token>
~~~

In Postman or Thunder Client, choose Bearer Token and paste only the token value. Replace each path parameter, such as `:jobId`, with the corresponding MongoDB ID.

### Accounts

| Method | Path | Access | Result |
| --- | --- | --- | --- |
| GET | `/` | Public | Server message |
| POST | `/api/auth/register` | Public | Creates an account |
| POST | `/api/auth/login` | Public | Returns a JWT and user details |
| GET | `/api/auth/profile` | Signed in | Returns the current user without the password |

Public registration accepts `jobseeker` (default) and `employer`. The user schema also supports `admin`, but public registration rejects that role. New passwords must contain at least 15 characters and fit within 72 UTF-8 bytes.

### Jobs

| Method | Path | Access | Result |
| --- | --- | --- | --- |
| GET | `/api/jobs` | Public | Lists active jobs, newest first |
| GET | `/api/jobs/:id` | Public | Returns one active job |
| POST | `/api/jobs` | Employer | Creates a job owned by the signed-in employer |
| PUT | `/api/jobs/:id` | Owner | Updates supplied fields |
| PATCH | `/api/jobs/:id` | Owner | Updates supplied fields |
| DELETE | `/api/jobs/:id` | Owner | Sets `isDeleted` to `true` |

Both PUT and PATCH preserve omitted fields. Sending a new `skills` array replaces the entire array. The server assigns the employer from the authenticated account.

### Applications

| Method | Path | Access | Result |
| --- | --- | --- | --- |
| POST | `/api/applications/:jobId` | Jobseeker | Applies once to an active job |
| GET | `/api/applications/my` | Signed in | Lists the caller's application history |
| GET | `/api/applications/job/:jobId` | Job owner | Lists applicants and their contact details |
| PATCH | `/api/applications/:applicationId/status` | Job owner | Changes the status for an active job |

Applications start as `Pending`. The accepted values are `Pending`, `Reviewed`, `Shortlisted`, `Accepted` and `Rejected`. Use the exact capitalization.

## Try the workflow in Postman

### 1. Create two accounts

Send this body to `POST /api/auth/register`. Replace the password placeholder with a private test password.

~~~json
{
  "name": "Example Employer",
  "email": "employer@example.com",
  "password": "<private employer password>",
  "role": "employer"
}
~~~

Repeat with a different name, email and password, and set `role` to `jobseeker`. Log in separately as each user with `POST /api/auth/login`. For example, the employer sends the following body.

~~~json
{
  "email": "employer@example.com",
  "password": "<private employer password>"
}
~~~

Keep the two tokens separate. Each login token expires after seven days.

### 2. Post a job as the employer

Send `POST /api/jobs` with the employer token. Save the returned `job._id` as the job ID.

~~~json
{
  "title": "Frontend Developer",
  "company": "Tech Solutions",
  "description": "Build responsive web interfaces.",
  "location": "Jaipur",
  "salary": 55000,
  "skills": ["HTML", "CSS", "JavaScript", "React"],
  "jobType": "Full-time"
}
~~~

The first five fields are required. The API stores salary as a number without a currency or pay period. Skills default to an empty array. Job types are `Full-time` (default), `Part-time`, `Internship` and `Contract`.

### 3. Apply as the jobseeker

Send `POST /api/applications/:jobId` with the jobseeker token. Save the returned `application._id` as the application ID. The cover letter is optional.

~~~json
{
  "coverLetter": "I have built responsive interfaces with React."
}
~~~

### 4. Review the application as the employer

Use `GET /api/applications/job/:jobId` to list applicants. Then send `PATCH /api/applications/:applicationId/status` using the **application ID**.

~~~json
{
  "status": "Shortlisted"
}
~~~

Switch to the jobseeker token and call `GET /api/applications/my` to confirm the new status.

### 5. Verify soft deletion with a temporary job

As the owner, send `DELETE /api/jobs/:id`. Verify the following behavior.

- The job disappears from the public list. Requests for its public details return 404.
- New applications, edits and repeated deletions return 404.
- The jobseeker's application history still includes the job with `isDeleted: true`.
- The employer can review past applicants. Attempts to change their status return 400.

## Error responses and limits

| HTTP status | Example |
| --- | --- |
| 400 | Invalid ID, malformed JSON, duplicate application or invalid status |
| 401 | Missing, expired or invalid token on a protected route |
| 403 | The user lacks the required role or does not own the job |
| 404 | Unknown route or unavailable job |
| 409 | Duplicate database record handled by the global error handler |
| 413 | JSON body exceeds the configured 100 KB limit |
| 429 | Login or registration request limit reached |
| 500 | Unexpected server error |

Login and registration each allow five requests per IP per minute in the current configuration. Each route counts requests separately, including successful attempts. Helmet sets security headers. Browser CORS permissions are separate from role and ownership checks.

## Project structure

~~~text
job-portal-backend/
├── src/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   └── jobController.js
│   ├── middleware/authMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   ├── Job.js
│   │   └── User.js
│   └── routes/
│       ├── applicationRoutes.js
│       ├── authRoutes.js
│       └── jobRoutes.js
├── .gitignore
├── package-lock.json
├── package.json
├── server.js
└── README.md
~~~

## Before deployment

- Set `NODE_ENV=production`, `FRONTEND_URL`, `MONGO_URI` and `JWT_SECRET` in the hosting provider's environment settings. Use the port assigned by the host.
- Replace any credentials exposed during development. Keep secrets, tokens and local environment files out of the repository.
- Confirm Atlas permits the host's outbound address. Verify that the server reconnects after a restart.
- Check rate limiting behind the hosting provider's proxy and review whether employer email addresses should appear in public job responses.
- Run `npm audit` and repeat the authorization and soft deletion checks against a test database.

## Planned improvements

Job search, filtering, pagination, resume uploads, email notifications, automated API tests, a React frontend and an admin dashboard.

## License

The package metadata declares ISC. This project was developed for learning and educational use.
