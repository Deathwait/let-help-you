# Implementation Plan - Learners' Report Cards System

Build a comprehensive web-based report card management system for schools. This system will allow admins to manage teachers, and teachers to manage students, record scores, and generate report cards.

## Scope Summary
- **Admin Dashboard**: Manage teacher accounts and system-wide settings.
- **Teacher Dashboard**: Manage students, record scores for multiple subjects, and view class performance.
- **Student Management**: Add, update, and delete student profiles.
- **Score Recording**: Log scores for subjects (Math, English, Science, etc.).
- **Automated Grading**: Calculate totals, averages, and assign letter grades (A-F).
- **Report Card Generation**: Export individual student report cards as printable PDFs.
- **Data Persistence**: Use `localStorage` for all data storage (Client-side only).

## Non-Goals
- Server-side database integration (Supabase/Postgres).
- Real-world email notifications or authentication (simulated auth only).
- Multi-school support.

## Assumptions & Risks
- **Persistence**: Data is stored in the browser's `localStorage`. Clearing browser data will wipe all records.
- **Security**: Simulated authentication (Admin/Teacher roles) is for UI demonstration and not cryptographically secure.
- **PDF Generation**: Will use `jsPDF` and `html2canvas` for client-side PDF creation.

## Affected Areas
- **Frontend**: React-based UI with Tailwind CSS and Shadcn UI components.
- **State Management**: Context API or simple hooks to manage `localStorage` state.
- **Routing**: `react-router-dom` for navigating between Admin, Teacher, and Student views.

## Implementation Phases

### Phase 1: Foundation & Data Structure (frontend_engineer)
- Define TypeScript interfaces for `User` (Admin/Teacher), `Student`, `Subject`, and `Score`.
- Create a `useLocalStorage` hook for persistent state management.
- Set up `react-router-dom` with basic routes (`/login`, `/admin`, `/dashboard`, `/student/:id`).
- **Deliverable**: Working routing and shared data context.

### Phase 2: Authentication & Admin Panel (frontend_engineer)
- Create a Login page with role-based redirection.
- Build the Admin Dashboard:
  - List teachers.
  - Create/Delete teacher accounts.
  - Toggle "Register Learners" permission for teachers.
- **Deliverable**: Functional login and teacher management for admins.

### Phase 3: Teacher Dashboard & Student Management (frontend_engineer)
- Build the Teacher Dashboard:
  - Performance summary (cards showing class average, pass/fail rates).
  - Student list table with search and filters.
- Add Student Registration form (accessible by admin and authorized teachers).
- **Deliverable**: Student list and registration workflow.

### Phase 4: Scoring & Grading Logic (frontend_engineer)
- Create a Score Entry interface:
  - Input scores for different subjects per student.
  - Form validation for score ranges (0-100).
- Implement grading logic:
  - Total and Average calculation.
  - Grade assignment:
    - 90-100: A
    - 80-89: B
    - 70-79: C
    - 60-69: D
    - < 60: F
- **Deliverable**: Scoring system with automated calculations.

### Phase 5: Report Card Generation & Export (frontend_engineer)
- Design a printable Report Card template (HTML/CSS).
- Integrate `jsPDF` to export the template as a PDF.
- Add a "Download Report Card" button to student details and dashboard.
- **Deliverable**: High-quality PDF export of student report cards.

### Phase 6: Final Polish & UI Refinements (quick_fix_engineer)
- Apply final styling using Tailwind and Shadcn UI.
- Add empty states and loading skeletons.
- Ensure responsive design for mobile and tablet views.
- **Deliverable**: Polished, production-ready UI.

## Sequence & Constraints
1. Phase 1 is a prerequisite for all others.
2. Phase 2 and 3 can be worked on concurrently if needed, but Phase 3 depends on Phase 2's role definitions.
3. Phase 5 requires Phase 4 to be completed so there is data to export.
