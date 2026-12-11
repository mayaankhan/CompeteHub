# CompeteHub API Contract (v1 draft)

Agreed between Member 1 (frontend), Member 2 (backend) and Member 3 (database).
Local base URL: `http://localhost:5000/api`

## 1. Conventions

- All requests and responses are JSON.
- Authentication: `Authorization: Bearer <token>` on every endpoint except those marked **Public**.
- The server takes the user's identity and role **only from the token**, never from the request body.
- Success: `200` (`201` for creates). `204` is fine for deletes.
- Errors: a JSON body `{ "message": "Short human-readable text" }` with a proper status:
  `400` invalid input, `401` missing/expired token, `403` wrong role, `404` not found,
  `409` conflict (e.g. email already exists), `500` server error.
  Never put stack traces or internal details in `message`.
- Calendar dates: `YYYY-MM-DD`. Timestamps: ISO 8601 (e.g. `2026-12-01T10:30:00Z`).
- IDs are strings. Status values are lowercase.
- CORS: allow the origin `http://localhost:5173` and the `Authorization` header
  (later also the deployed frontend URL).

## 2. Data shapes

**User** (never include the password)

```json
{
  "id": "u1",
  "name": "Ayesha Khan",
  "email": "student@demo.com",
  "role": "student",
  "interests": ["Artificial Intelligence"],
  "skills": ["Python"]
}
```

`role` is `student`, `organizer` or `admin`. `interests` and `skills` exist for students only.
Public registration may create only `student` and `organizer`. Admins are created by the team.

**Competition**

```json
{
  "id": "c1",
  "title": "Campus AI Hackathon 2027",
  "organizer": "Code Society, NED University",
  "organizerEmail": "x@example.com",
  "organizerId": "u2",
  "category": "Hackathons",
  "mode": "Online",
  "location": "Online",
  "prize": "PKR 100,000",
  "deadline": "2026-12-07",
  "startDate": "2026-12-13",
  "endDate": "2026-12-15",
  "topics": ["Artificial Intelligence"],
  "requiredSkills": ["Python"],
  "eligibility": "Open to all students.",
  "description": "...",
  "registrationUrl": "https://example.com/register",
  "status": "approved",
  "rejectionReason": null,
  "submittedAt": "2026-11-11T09:00:00Z",
  "reviewedAt": null,
  "reviewedBy": null
}
```

- `category` is one of: Hackathons, Programming, Artificial Intelligence, Cybersecurity,
  Business, Entrepreneurship, Design, Robotics, Workshops, Other.
- `mode` is `Online` or `On-site`. `status` is `pending`, `approved` or `rejected`.
- `registrationUrl` must be validated as an `http(s)` URL on the server too.
- **Recommendation** = Competition plus `"match": 94` (0-100) and `"reason": "Matches your interest in ..."`.

**Registration**

```json
{
  "competitionId": "c1",
  "status": "registered",
  "registeredAt": "...",
  "completedAt": null,
  "competition": {}
}
```

`status` is `registered` or `completed`. `competition` is the full Competition object.

**Achievement**

```json
{
  "id": "a1",
  "competitionName": "Campus AI Hackathon",
  "date": "2026-10-20",
  "result": "1st place",
  "description": "...",
  "createdAt": "...",
  "certificate": {
    "key": "certificates/u1/abc.pdf",
    "name": "cert.pdf",
    "type": "application/pdf",
    "url": "<temporary signed GET url>"
  }
}
```

`certificate` may be `null`. `url` is a short-lived pre-signed S3 URL generated on every GET.

**Notification**

```json
{
  "id": "n1",
  "message": "Campus AI Hackathon closes in 6 days.",
  "time": "2026-12-01T08:00:00Z",
  "read": false
}
```

## 3. Endpoints

### Health and auth

| Method | Path                    | Who    | Body                                                   | Response                                                         |
| ------ | ----------------------- | ------ | ------------------------------------------------------ | ---------------------------------------------------------------- |
| GET    | `/health`               | Public | -                                                      | `{ "status": "ok" }`                                             |
| POST   | `/auth/register`        | Public | `{ name, email, password, role, interests?, skills? }` | `201` `{ token, user }`                                          |
| POST   | `/auth/login`           | Public | `{ email, password }`                                  | `{ token, user }`                                                |
| POST   | `/auth/forgot-password` | Public | `{ email }`                                            | `{ message }` (always success, never reveal if the email exists) |
| POST   | `/auth/reset-password`  | Public | `{ token, newPassword }`                               | `{ message }`                                                    |

### Student: discovery

| Method | Path                | Who                | Response                                                          |
| ------ | ------------------- | ------------------ | ----------------------------------------------------------------- |
| GET    | `/competitions`     | any logged-in user | Array of Competition, **approved only**                           |
| GET    | `/competitions/:id` | any logged-in user | Competition, **approved only** (otherwise `404`)                  |
| GET    | `/recommendations`  | student            | Array of Recommendation, open competitions only, best match first |

### Student: personal data (all require role `student`)

| Method | Path                                        | Body                                                                                       | Response                                                                                                                                  |
| ------ | ------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/students/me/dashboard`                    | -                                                                                          | `{ availableCount, savedCount, registeredCount, completedCount, upcomingDeadlines: [Competition], recentActivity: [{ id, text, time }] }` |
| GET    | `/students/me/saved`                        | -                                                                                          | Array of Competition                                                                                                                      |
| POST   | `/students/me/saved`                        | `{ competitionId }`                                                                        | `201`                                                                                                                                     |
| DELETE | `/students/me/saved/:competitionId`         | -                                                                                          | `204`                                                                                                                                     |
| GET    | `/students/me/registrations`                | -                                                                                          | Array of Registration                                                                                                                     |
| POST   | `/students/me/registrations`                | `{ competitionId }`                                                                        | `201` (status `registered`)                                                                                                               |
| PATCH  | `/students/me/registrations/:competitionId` | `{ status: "completed" }`                                                                  | `200`                                                                                                                                     |
| DELETE | `/students/me/registrations/:competitionId` | -                                                                                          | `204`                                                                                                                                     |
| GET    | `/students/me/reminders?days=7`             | -                                                                                          | Competitions the student saved, has not registered for, that close within `days`                                                          |
| GET    | `/students/me/achievements`                 | -                                                                                          | Array of Achievement                                                                                                                      |
| POST   | `/students/me/achievements`                 | `{ competitionName, date, result, description, certificate: { key, name, type } \| null }` | `201` Achievement                                                                                                                         |
| PUT    | `/students/me/achievements/:id`             | same as POST                                                                               | Achievement                                                                                                                               |
| DELETE | `/students/me/achievements/:id`             | -                                                                                          | `204`                                                                                                                                     |

### Certificate upload (S3)

1. Frontend calls `POST /uploads/certificate-url` (role `student`) with `{ fileName, contentType }`.
2. Server validates `contentType` (`application/pdf`, `image/png`, `image/jpeg`) and size limit (5 MB),
   then returns `{ uploadUrl, key }`: a short-lived pre-signed **PUT** URL and the object key
   (e.g. `certificates/<userId>/<uuid>.<ext>`). Never trust the file name for the key.
3. Browser uploads the file straight to S3 with `PUT uploadUrl`. It never passes through Express.
4. Browser sends `key` inside the achievement body. Server stores the key (not a public URL).
5. When returning achievements, server generates a fresh pre-signed **GET** URL as `certificate.url`.
   Add `ResponseContentDisposition: attachment` if you want the Download button to force a download.
6. The S3 bucket stays **private**. It needs a CORS rule allowing `PUT` and `GET` from the frontend origin.

### Notifications

| Method | Path             | Who                | Response                                                                                                                   |
| ------ | ---------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/notifications` | any logged-in user | Array of Notification, newest first (deadline reminders from EventBridge/Lambda/SNS, approval and rejection notices, etc.) |

### Organizer (role `organizer`; may only touch their OWN competitions)

| Method | Path                          | Body                                                                                                                                                     | Response                                                                                                                                                                      |
| ------ | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/organizer/stats`            | -                                                                                                                                                        | `{ total, pending, approved, rejected, recent: [Competition up to 5], needsAttention: [rejected Competitions] }`                                                              |
| GET    | `/organizer/competitions`     | -                                                                                                                                                        | Array of Competition, newest first                                                                                                                                            |
| GET    | `/organizer/competitions/:id` | -                                                                                                                                                        | Competition (`404` if not theirs)                                                                                                                                             |
| POST   | `/organizer/competitions`     | `{ title, organizer, category, mode, location, prize, deadline, startDate, endDate, topics, requiredSkills, eligibility, description, registrationUrl }` | `201` Competition. **Server sets `status: "pending"`, `organizerId`, `organizerEmail`, `submittedAt`.** Ignore any such fields sent by the client                             |
| PUT    | `/organizer/competitions/:id` | same fields as POST                                                                                                                                      | Competition. Allowed only while `pending` or `rejected`; the result becomes `pending` again and `rejectionReason` is cleared. Editing an `approved` competition returns `403` |
| DELETE | `/organizer/competitions/:id` | -                                                                                                                                                        | `204`. Same rule: not allowed once `approved`                                                                                                                                 |

### Admin (role `admin`, checked on EVERY endpoint)

| Method | Path                                | Body                                   | Response                                                                                                                                                                                |
| ------ | ----------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/admin/stats`                      | -                                      | `{ totalUsers, students, organizers, admins, totalCompetitions, pending, approved, rejected, pendingQueue: [Competition up to 5, oldest first], recentActivity: [{ id, text, time }] }` |
| GET    | `/admin/competitions`               | -                                      | Array of Competition (all statuses), newest first                                                                                                                                       |
| GET    | `/admin/competitions/:id`           | -                                      | Competition                                                                                                                                                                             |
| GET    | `/admin/submissions?status=pending` | -                                      | Array of Competition, oldest first                                                                                                                                                      |
| PATCH  | `/admin/competitions/:id/approve`   | -                                      | `200`. Only from `pending`. Records `reviewedBy` and `reviewedAt`                                                                                                                       |
| PATCH  | `/admin/competitions/:id/reject`    | `{ reason }` (optional, max 300 chars) | `200`. Only from `pending`. Stores `rejectionReason`                                                                                                                                    |
| PUT    | `/admin/competitions/:id`           | same fields as the organizer POST      | Competition. Status and owner stay unchanged                                                                                                                                            |
| DELETE | `/admin/competitions/:id`           | -                                      | `204`                                                                                                                                                                                   |

## 4. Security rules the frontend relies on

1. Role checks happen on the **server** for every endpoint. Hiding a page in React is not security.
2. A student must **never** receive a non-approved competition from any endpoint.
3. Ownership checks: students only reach their own saved/registrations/achievements, organizers only their own competitions.
4. Passwords are hashed (bcrypt or argon2) and never returned. Rate-limit `/auth/login`.
5. Validate every field on the server too. The frontend validation is only for convenience.
6. Secrets (AWS keys, JWT secret, DB credentials) live only on the server / IAM roles, never in the frontend.

## 5. Suggestions for Member 3 (DynamoDB), adjust freely

- Users: PK `userId`, GSI on `email`.
- Competitions: PK `competitionId`, GSI on `status` (+ `deadline`), GSI on `organizerId`.
- Saved / Registrations: PK `userId`, SK `competitionId`.
- Achievements: PK `userId`, SK `achievementId`.
- Notifications: PK `userId`, SK `createdAt`.
