# FocusList

A full-stack task management application built with the MERN stack (MongoDB, Express, React, Node.js). Create tasks, organize with Kanban boards, set reminders, and track your productivity with analytics.

## Features

### Task Management
- **Create tasks** — Add tasks with text, priority (High/Medium/Low), category (Personal/Work/Study/Other), due date, and status (Todo/In Progress/Done)
- **Edit tasks** — Click the edit icon on any task to rename it inline
- **Drag & Drop reorder** — Drag tasks within the list view to reorder them
- **Bulk actions** — Clear all completed tasks or delete all tasks at once
- **Search & Filter** — Search tasks by text, filter by All / Active / Completed

### Kanban Board
- **3 columns** — Todo, In Progress, Done
- **Drag & Drop between columns** — Drag a card from one column and drop it into another to update its status
- **Kanban cards** — Each card shows priority badge, category, task text, due date, and reminder info
- **View toggle** — Switch between List, Grid, and Board views using the toggle button

### Smart Reminders
- **Due dates** — Set a due date when creating or editing a task
- **"Soon" badge** — Tasks due within a configurable threshold (default 48 hours) show a "Soon" badge
- **"Overdue" badge** — Past-due tasks automatically show an "Overdue" badge
- **Reminder time** — Set a specific time for email reminders
- **Email notifications** — Receive email reminders at the set time (configurable in Settings)
- **Cron job** — Backend runs every minute to check for tasks with pending reminders

### Analytics Dashboard
- **Charts** — Doughnut chart for completion status, bar chart for priority distribution, line chart for weekly trends
- **Stats cards** — Total tasks, active, completed, completion rate, overdue, reminders count
- **Category breakdown** — Visual bar chart showing distribution across Personal, Work, Study, Other
- **Full page dashboard** — Accessible from the chart icon in the task page header

### Real-time Sync
- **WebSocket connection** — All task operations sync in real-time via Socket.IO
- **Instant updates** — When you create, update, or delete a task, other open sessions update automatically

### Settings
- **Soon threshold** — Set how many hours before the due date the "Soon" badge appears (1-720 hours)
- **Default reminder time** — Set a default time that pre-fills when creating new tasks
- **Email notifications** — Toggle email reminders on/off
- **Default priority** — Choose the default priority for new tasks
- **Default category** — Choose the default category for new tasks

### Other Features
- **Dark Mode** — Toggle between light and dark themes (persisted in localStorage)
- **Export** — Export tasks to CSV or print-friendly PDF format
- **Print** — Print the current task list directly
- **Statistics modal** — Quick stats popup showing task breakdown by priority and category
- **Responsive design** — Works on desktop and mobile devices
- **User authentication** — Sign up / Sign in with JWT-based auth

## Tech Stack

| Layer     | Technology                                  |
| --------- | ------------------------------------------- |
| Frontend  | React 18, React Router 6, Chart.js, Socket.IO Client, Vite 5 |
| Backend   | Node.js, Express 4, Socket.IO 4, Mongoose 8, JWT |
| Database  | MongoDB (with mongodb-memory-server fallback) |
| Email     | Nodemailer + node-cron (scheduled reminders) |

## How to Use

### 1. Authentication
1. Open the app at `http://localhost:5173`
2. Click **Get Started** or **Sign In**
3. Create a new account (name, email, password) or sign in with existing credentials
4. You'll be redirected to the main task page

### 2. Creating Tasks
1. Type your task in the input field (top of the page)
2. Select **Priority** — High (red), Medium (yellow), Low (green)
3. Select **Category** — Personal, Work, Study, or Other
4. Set **Due Date & Time** — Optional, used for reminders
5. Select **Status** — Todo (default), In Progress, or Done
6. Click **Add** to create the task

### 3. Managing Tasks
- **Complete a task** — Check the checkbox on the left
- **Edit text** — Click the pen icon, type new text, press Enter or click check
- **Delete** — Click the trash icon
- **Reorder** — Drag the task by its handle and drop at a new position (List view only)
- **Search** — Use the search bar to filter tasks by text
- **Filter** — Click All / Active / Completed tabs to filter

### 4. Using the Kanban Board
1. Click the view toggle button (grid icon) to cycle: **List → Grid → Board**
2. In Board view, you'll see 3 columns: **Todo**, **In Progress**, **Done**
3. **Move a task** — Drag any card from one column and drop it into another
4. The status updates automatically — moving to "Done" also checks the task as completed
5. Switch back to List or Grid view whenever you prefer

### 5. Viewing Analytics
- Click the **chart icon** in the controls bar to open the Stats modal (quick overview)
- Click the **bar chart icon** to go to the full Dashboard page with:
  - Completion doughnut chart
  - Priority bar chart
  - Weekly trend line chart
  - Category breakdown bars

### 6. Configuring Settings
1. Click the **gear icon** (⚙️) in the header
2. **Soon Date** — Set when the "Soon" badge appears (in hours before due date)
3. **Reminders** — Set a default reminder time and toggle email notifications
4. **Defaults** — Choose default priority and category for new tasks
5. Click **Save Settings** — changes apply immediately

### 7. Exporting Tasks
- Click **CSV** to download tasks as a CSV file (openable in Excel)
- Click **PDF** to open a print-friendly version for printing or saving as PDF
- Click **Print** to use the browser's print dialog

### 8. Dark Mode
- Click the **moon/sun icon** in the header to toggle dark mode
- Your preference is saved and persists across sessions

## Project Structure

```
Todo/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── auth.js            # JWT authentication middleware
│   ├── models/
│   │   ├── Task.js            # Task schema (text, status, priority, category, dueDate, reminder)
│   │   ├── User.js            # User schema (name, email, password)
│   │   └── UserSettings.js    # User settings schema (soonThreshold, reminders, defaults)
│   ├── routes/
│   │   ├── auth.js            # POST /signup, POST /login, GET /me
│   │   ├── tasks.js           # CRUD + reorder + bulk delete
│   │   └── settings.js        # GET/PUT user settings
│   ├── .env                   # Environment variables
│   └── server.js              # Express app + Socket.IO + cron reminders
├── frontend/
│   ├── public/
│   │   ├── favicon.svg        # Browser tab icon
│   │   ├── logo.svg           # App logo
│   │   ├── logo192.svg        # PWA icon 192x192
│   │   ├── logo512.svg        # PWA icon 512x512
│   │   ├── manifest.json      # PWA manifest
│   │   └── sw.js              # Service worker
│   ├── src/
│   │   ├── components/
│   │   │   ├── ExportButtons.jsx   # CSV / PDF / Print buttons
│   │   │   ├── FilterBar.jsx       # All / Active / Completed tabs
│   │   │   ├── Header.jsx          # App header with nav, theme toggle, logout
│   │   │   ├── KanbanBoard.jsx     # Kanban columns with drag-and-drop cards
│   │   │   ├── SearchBar.jsx       # Search input
│   │   │   ├── StatsModal.jsx      # Quick stats popup
│   │   │   ├── TaskForm.jsx        # Create task form
│   │   │   ├── TaskItem.jsx        # Single task row/card
│   │   │   └── TaskList.jsx        # Task list with drag reorder
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     # Auth state, login, signup, logout
│   │   │   └── SocketContext.jsx   # WebSocket connection
│   │   ├── pages/
│   │   │   ├── AuthPage.jsx        # Login / Signup page
│   │   │   ├── Dashboard.jsx       # Analytics with Chart.js
│   │   │   ├── LandingPage.jsx     # Marketing landing page
│   │   │   ├── SettingsPage.jsx    # User settings page
│   │   │   └── TodoPage.jsx        # Main task management page
│   │   ├── styles/
│   │   │   └── App.css             # All styles (light + dark theme)
│   │   ├── App.jsx                 # Root component with routes
│   │   └── main.jsx                # Entry point
│   ├── index.html
│   └── vite.config.js
├── legacy/                     # Original vanilla JS version (archived)
├── package.json                # Root scripts (dev, build, install:all)
└── README.md
```

## Getting Started

### Prerequisites

- **Node.js** 18 or higher
- **MongoDB** — Local installation or MongoDB Atlas URI

### Installation

```bash
# Install all dependencies (root + backend + frontend)
npm run install:all
```

### Configuration

Create and edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/todo-app
JWT_SECRET=your-secret-key-change-this
JWT_EXPIRES_IN=7d

# Email (for reminders) — optional, skip if not needed
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

CLIENT_URL=http://localhost:5173
```

> **Note**: Email reminders require a valid SMTP configuration. Without it, the cron job will silently skip email sending but the app will work fine.

### Run (Development)

```bash
npm run dev
```

This starts both servers concurrently:
- **Frontend**: `http://localhost:5173`
- **Backend**:  `http://localhost:5000`

### Build (Production)

```bash
npm run build
# Output in frontend/dist/
```

### Run Individually

```bash
# Backend only
npm run server

# Frontend only
npm run client
```

## API Endpoints

### Authentication

| Method | Endpoint           | Body                          | Response       |
| ------ | ------------------ | ----------------------------- | -------------- |
| POST   | `/api/auth/signup` | `{ name, email, password }`   | `{ token, user }` |
| POST   | `/api/auth/login`  | `{ email, password }`         | `{ token, user }` |
| GET    | `/api/auth/me`     | _Authorization: Bearer token_ | `{ user }`     |

### Tasks

| Method | Endpoint                     | Body / Query                  | Description          |
| ------ | ---------------------------- | ----------------------------- | -------------------- |
| GET    | `/api/tasks`                 | _Bearer token_                | Get all tasks (sorted by order) |
| POST   | `/api/tasks`                 | `{ text, priority, category, dueDate, reminderTime, status }` | Create task |
| PUT    | `/api/tasks/:id`             | `{ any task fields }`         | Update task          |
| DELETE | `/api/tasks/:id`             | _Bearer token_                | Delete task          |
| PUT    | `/api/tasks/reorder/all`     | `{ ids: [taskId, ...] }`      | Reorder tasks (set order index) |
| DELETE | `/api/tasks/completed/all`   | _Bearer token_                | Clear all completed tasks |
| DELETE | `/api/tasks/all`             | _Bearer token_                | Delete all tasks     |

### Settings

| Method | Endpoint           | Body                                                     | Description       |
| ------ | ------------------ | -------------------------------------------------------- | ----------------- |
| GET    | `/api/settings`    | _Bearer token_                                           | Get user settings (auto-creates defaults) |
| PUT    | `/api/settings`    | `{ soonThreshold, defaultReminderTime, emailNotifications, defaultPriority, defaultCategory }` | Update settings |

### System

| Method | Endpoint        | Response                       |
| ------ | --------------- | ------------------------------ |
| GET    | `/api/health`   | `{ status: "ok" }`             |
| GET    | `/`             | `{ name, version, status }`    |

## WebSocket Events

| Event          | Direction       | Payload            | Description                |
| -------------- | --------------- | ------------------ | -------------------------- |
| `task:create`  | Client → Server | `task object`      | Notify others of new task  |
| `task:update`  | Client → Server | `task object`      | Notify others of update    |
| `task:delete`  | Client → Server | `{ id }`           | Notify others of deletion  |
| `task:created` | Server → Client | `task object`      | Received new task          |
| `task:updated` | Server → Client | `task object`      | Received task update       |
| `task:deleted` | Server → Client | `{ id }`           | Received task deletion     |

## Environment Variables

| Variable         | Default                          | Description                |
| ---------------- | -------------------------------- | -------------------------- |
| `PORT`           | `5000`                           | Backend server port        |
| `MONGODB_URI`    | `mongodb://localhost:27017/todo-app` | MongoDB connection string |
| `JWT_SECRET`     | (required)                       | Secret for signing tokens  |
| `JWT_EXPIRES_IN` | `7d`                             | Token expiration duration  |
| `EMAIL_HOST`     | `smtp.gmail.com`                 | SMTP host for email        |
| `EMAIL_PORT`     | `587`                            | SMTP port                  |
| `EMAIL_USER`     | —                                | SMTP email address         |
| `EMAIL_PASS`     | —                                | SMTP app password          |
| `CLIENT_URL`     | `http://localhost:5173`          | CORS allowed origin        |

## Notes

- MongoDB is optional for basic functionality. If MongoDB is unavailable, the server starts without a database connection but most features won't work.
- For Gmail SMTP, use an [App Password](https://support.google.com/accounts/answer/185833) — do not use your regular password.
