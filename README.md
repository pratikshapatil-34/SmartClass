# SmartClass – Smart Classroom & Timetable Scheduler

<p align="center">
  <strong>A Smart Solution for Automated Academic Timetable Management</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-TypeScript-blue?logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" />
  <img src="https://img.shields.io/badge/Express.js-Framework-black?logo=express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb" />
  <img src="https://img.shields.io/badge/Status-In%20Development-orange" />
</p>

## About the Project

**SmartClass** is a full-stack web application designed to simplify and automate classroom and academic timetable management.

Educational institutions often face challenges in creating academic timetables while managing faculty availability, classroom capacity, subject requirements, and scheduling conflicts.

SmartClass aims to solve these problems by providing a centralized platform to manage academic resources and generate optimized, conflict-free timetables.

The application helps administrators manage faculty, classrooms, and subjects while providing an organized timetable generation and visualization system.

## Key Features

### 1. Dashboard
- Overview of academic resources.
- Faculty, classroom, and subject statistics.
- Timetable analytics.
- Total teaching hours and scheduling insights.

### 2. Faculty Management
- Add new faculty members.
- View faculty information.
- Update faculty details.
- Delete faculty records.

### 3. Classroom Management
- Add and manage classrooms.
- Maintain classroom capacity.
- Manage classroom facilities.
- Edit and delete classroom information.

### 4. Subject Management
- Add and manage academic subjects.
- Store subject codes and departments.
- Assign semester information.
- Configure lecture duration.
- Define weekly lecture requirements.

### 5. Automated Timetable Generation
- Generate timetables based on academic requirements.
- Consider semester and division.
- Consider student strength and classroom capacity.
- Assign available faculty and classrooms.
- Avoid scheduling conflicts.

### 6. Timetable Management
- View generated timetables.
- Display schedules by day and time.
- Organize timetable information by semester and division.
- Delete existing timetable records.

### 7. Analytics
- Visualize academic scheduling information.
- Monitor teaching hours.
- View classroom and faculty statistics.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Communication | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Charts | Recharts |
| Development Tools | VS Code, Postman / Thunder Client |
| Version Control | Git & GitHub |

## Project Architecture

```text
SmartClass/
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   └── services.ts
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── FacultyPage.tsx
│   │   │   ├── ClassroomsPage.tsx
│   │   │   ├── SubjectsPage.tsx
│   │   │   ├── TimetablePage.tsx
│   │   │   ├── GeneratePage.tsx
│   │   │   └── SettingsPage.tsx
│   │   └── types/
│   │
│   └── package.json
│
├── server/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── README.md
```

*Note: Adjust the folder structure if your actual project differs.*

## Installation and Setup

Follow these steps to run SmartClass locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd SmartClass
```

### Step 2: Backend Setup

Navigate to the backend folder:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend server using your configured development script:

```bash
npm run dev
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### Step 4: Open the Application

Visit:

```text
http://localhost:5173
```

Backend API:

```text
http://localhost:5000
```

## API Endpoints

The application provides REST APIs for managing academic resources.

| Module | Operations |
|---|---|
| Faculty | Create, Read, Update, Delete |
| Classrooms | Create, Read, Update, Delete |
| Subjects | Create, Read, Update, Delete |
| Timetable | Generate, View, Delete |

Main API route groups:

```text
/api/faculty
/api/classrooms
/api/subjects
/api/timetable
```

## Future Enhancements

- AI-powered timetable optimization.
- Advanced faculty availability management.
- Automatic workload balancing.
- Email notifications and timetable sharing.
- PDF and Excel timetable exports.
- Student and faculty login authentication.
- Real-time timetable updates.
- Mobile-friendly application.

## Project Goals

SmartClass aims to:

- Reduce manual timetable preparation.
- Minimize faculty and classroom scheduling conflicts.
- Improve academic resource utilization.
- Simplify timetable management.
- Provide an efficient and scalable scheduling solution.

## Developer

**Developed by:** Pratiksha Patil

**Project:** SmartClass – Smart Classroom & Timetable Scheduler

**Domain:** Full Stack Web Development

**Technology:** MERN Stack

**Purpose:** Internship Project

## Connect With Me

- GitHub: [Pratiksha Patil](https://github.com/pratikshapatil-34)
- LinkedIn: [LinkedIn Pratiksha](www.linkedin.com/in/pratiksha-patil-518907284)

---

<p align="center">
  <strong>SmartClass – Making Academic Scheduling Smarter, Simpler, and More Efficient.</strong>
</p>
