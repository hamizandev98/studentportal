# Student Portal

Online examination and student management system built with Laravel 12, React 19, and Inertia.js.

## Tech Stack

- **Backend:** Laravel 12, Inertia.js, Spatie Laravel Permission
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- **Auth:** Laravel Fortify
- **Build:** Vite + Wayfinder

## Setup

### 1. Clone the project

```bash
git clone <repo-url> studentportal
cd studentportal
```

### 2. Install dependencies

```bash
composer install
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
php artisan key:generate
```

Open `.env` and update the database section:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=studentportal
DB_USERNAME=root
DB_PASSWORD=
```

### 4. Run migrations and seed data

```bash
php artisan migrate
php artisan db:seed
```

### 5. Start the server

Open two terminals:

```bash
# Terminal 1
php artisan serve

# Terminal 2
npm run dev
```

Open [http://localhost:8000](http://localhost:8000)

## Demo Accounts

| Role     | Email               | Password |
|----------|---------------------|----------|
| Admin    | admin@portal.com    | password |
| Lecturer | lecturer@portal.com | password |
| Student  | student@portal.com  | password |

> Running `php artisan db:seed` also creates additional dummy lecturers and students with pre-filled classrooms, exams, and attempts for testing.

## Roles

- **Admin** — manage users and subjects
- **Lecturer** — manage classrooms, build exams, grade open-text answers
- **Student** — take timed exams, view graded results

## Note

After modifying routes or controllers, regenerate Wayfinder types:

```bash
php artisan wayfinder:generate
```