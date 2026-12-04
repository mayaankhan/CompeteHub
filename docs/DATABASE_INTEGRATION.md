# CompeteHub — Database Structure & Backend Integration

## 1. Project Information

**Project:** CompeteHub  
**Database:** Amazon DynamoDB  
**AWS Region:** `ap-southeast-2` (Asia Pacific — Sydney)  
**Backend:** Node.js + Express.js  
**AWS SDK:** AWS SDK for JavaScript v3

The backend must communicate with DynamoDB. The React frontend must never connect directly to DynamoDB.

Architecture:

React Frontend → Express Backend → DynamoDB

Amazon S3 will store uploaded achievement certificates.

---

## 2. DynamoDB Tables

Five tables have been created in AWS.

### Table 1: CompeteHub-Users

**Partition Key:** `userId` (String)  
**Sort Key:** None

Attributes:

| Attribute | Purpose |
|---|---|
| userId | Unique user identifier |
| fullName | User's full name |
| email | Login email |
| passwordHash | Securely hashed password |
| role | Student, Organizer, or Admin |
| skills | Array of user skills |
| interests | Array of user interests |
| createdAt | Account creation timestamp |

**GSI: EmailIndex**
- Partition Key: `email` (String)
- Used to find users by email during login and registration.

### Table 2: CompeteHub-Competitions

**Partition Key:** `competitionId` (String)  
**Sort Key:** None

Attributes:

| Attribute | Purpose |
|---|---|
| competitionId | Unique competition identifier |
| title | Competition title |
| description | Competition details |
| category | Competition category |
| requiredSkills | Required skills |
| eligibility | Eligibility requirements |
| registrationDeadline | Registration deadline |
| startDate | Competition start date |
| endDate | Competition end date |
| mode | Online or On-site |
| location | Competition location |
| registrationUrl | External registration link |
| organizerId | User ID of submitting organizer |
| status | Pending, Approved, or Rejected |
| rejectionReason | Reason for rejection, if applicable |
| createdAt | Submission timestamp |

**GSI: StatusDeadlineIndex**
- Partition Key: `status` (String)
- Sort Key: `registrationDeadline` (String)
- Used to retrieve competitions by approval status and deadline.

**GSI: OrganizerIndex**
- Partition Key: `organizerId` (String)
- Sort Key: `createdAt` (String)
- Used to retrieve competitions submitted by an organizer.

### Table 3: CompeteHub-SavedCompetitions

**Partition Key:** `studentId` (String)  
**Sort Key:** `competitionId` (String)

Attributes:
- studentId
- competitionId
- savedAt

Purpose: Stores competitions saved by students.

### Table 4: CompeteHub-Registrations

**Partition Key:** `studentId` (String)  
**Sort Key:** `competitionId` (String)

Attributes:
- studentId
- competitionId
- status
- registeredAt
- completedAt

Allowed registration statuses:
- Registered
- Completed
- Cancelled

**GSI: CompetitionIndex**
- Partition Key: `competitionId` (String)
- Sort Key: `studentId` (String)
- Used to retrieve students registered for a particular competition.

### Table 5: CompeteHub-Achievements

**Partition Key:** `studentId` (String)  
**Sort Key:** `achievementId` (String)

Attributes:
- studentId
- achievementId
- competitionName
- competitionDate
- result
- description
- certificateKey
- createdAt

Purpose: Stores students' achievement and certificate metadata.

Certificate files must be uploaded to Amazon S3. DynamoDB stores only the S3 object key in `certificateKey`, not the actual file.

---

## 3. Important Development Rules

1. Passwords must be hashed using bcrypt before saving. Never store plaintext passwords.
2. Use ISO 8601 date strings for dates and timestamps.
3. Competition status must be one of: `Pending`, `Approved`, `Rejected`.
4. Registration status must be one of: `Registered`, `Completed`, `Cancelled`.
5. Use UUIDs or another consistent unique ID strategy for generated IDs.
6. Store certificate files in S3 and their object keys in DynamoDB.
7. Use environment variables or an appropriate AWS credential provider. Never hardcode AWS credentials.
8. Never commit `.env` files, access keys, secret keys, or passwords to GitHub.
9. Use the AWS SDK for JavaScript v3.
10. Validate incoming data in the backend before database writes.

---

## 4. Required Database Operations

The backend should support these operations:

### Users
- Create user
- Get user by ID
- Find user by email using EmailIndex
- Update user profile
- Delete user

### Competitions
- Create competition
- Get competition by ID
- List approved competitions
- Search competitions by title
- Filter competitions by category, mode, and deadline
- Get competitions by organizer
- Update competition
- Approve or reject competition
- Delete competition

### Saved Competitions
- Save a competition
- Get a student's saved competitions
- Remove a saved competition

### Registrations
- Register a student for a competition
- Get a student's registrations
- Update registration status
- Cancel registration
- Get students registered for a competition using CompetitionIndex

### Achievements
- Create achievement
- Get a student's achievements
- Update achievement
- Delete achievement

---

## 5. AWS Configuration

| Setting | Value |
|---|---|
| Region | `ap-southeast-2` |
| Capacity mode | On-demand |
| Table class | DynamoDB Standard |
| Encryption | AWS-owned key |
| Projection type for GSIs | All |

The backend should use the existing DynamoDB tables and indexes. Do not create duplicate tables.

Use the following table names exactly:

- `CompeteHub-Users`
- `CompeteHub-Competitions`
- `CompeteHub-SavedCompetitions`
- `CompeteHub-Registrations`
- `CompeteHub-Achievements`

---

## 6. CRUD Demonstration Requirement

The project must demonstrate all four database operations:

- **Create:** Add a new competition.
- **Read:** Retrieve that competition.
- **Update:** Change its title or description.
- **Delete:** Delete that competition.

Verify the changes in DynamoDB and capture screenshots for the assignment report.

---

## 7. Backend Integration Notes

The backend developer should:

1. Configure the AWS SDK v3.
2. Connect to the existing DynamoDB tables.
3. Implement database operations using the exact table and index names above.
4. Expose Express REST API endpoints for the frontend.
5. Test database operations using Postman.
6. Coordinate any required schema or API changes before implementing them.

**Important:** This document is the agreed initial database contract. Any changes to table keys, index names, or attribute conventions must be communicated between the database and backend developers before implementation.