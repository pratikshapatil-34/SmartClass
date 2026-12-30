# Project memory

## Product intent & audience

- SmartClass – Intelligent Classroom & Timetable Scheduler: admin-facing university SaaS for managing faculty, classrooms, subjects and generating weekly timetables.
- Frontend-only Vite + React app consuming an existing Express/MongoDB backend (base URL `http://localhost:5000`, overridable via `VITE_API_BASE_URL`; Settings page allows runtime override). No Supabase/Firebase; never create or replace the backend.
- Audience: university administrators/coordinators; codebase kept clean and beginner-friendly.

## Brand personality & voice

- Professional, trustworthy, production-grade SaaS tone; helpful error/empty-state copy (e.g., friendly "backend unreachable" messages with retry).

## Visual design & UX direction

- White/light background, navy sidebar, indigo accents; modern cards, rounded corners, subtle shadows.
- Clean sidebar navigation (Dashboard, Faculty, Classrooms, Subjects, Timetable, Generate Timetable, Settings); collapses to slide-out menu on mobile.
- Inter font; restrained transitions; avoid heavy gradients and excessive animation.
- Patterns in use: pop-up/modal forms for add/edit, delete confirmation, search on faculty list, quick action buttons, activity feed on Dashboard, weekly timetable grid with semester/division filters, loading spinners, retry buttons, empty states.

## Decisions, constraints & rationale

- Stack: React + Vite (JSX), Tailwind CSS, React Router DOM, Axios, lucide-react icons only; no extra UI/icon packages.
- `@/` path alias maps to `src/`; reusable components and organized folder structure (types, API client, pages, components).
- All dashboard stats pulled live from APIs — never hardcoded.
- API integration: full CRUD for `/api/faculty`, `/api/classrooms`, `/api/subjects`; `GET /api/timetable`; `POST /api/timetable/generate`.
- Timetable payload shape assumed: entries include `day`, `startTime`, `endTime`, `subject`, `faculty`, `classroom`, `semester`, `division` — awaiting backend field confirmation.
- Production build passes typecheck; form payload type mismatches were fixed during implementation.

## Open questions & assumptions

- Exact backend timetable response shape unconfirmed; grid cells may blank if field names differ.
- Backend must be running on port 5000 for real data; offline behavior is handled with friendly errors.
- Assume single-semester/division filtering is sufficient; no auth flow has been requested or built yet.