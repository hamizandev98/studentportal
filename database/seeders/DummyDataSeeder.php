<?php

namespace Database\Seeders;

use App\Models\Classroom;
use App\Models\ExamAttempt;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\Subject;
use App\Models\User;
use App\Models\Exam;
use App\Models\AttemptAnswer;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class DummyDataSeeder extends Seeder
{
    public function run(): void
    {
        // Ensure roles exist
        $lecturerRole = Role::firstOrCreate(['name' => 'lecturer', 'guard_name' => 'web']);
        $studentRole  = Role::firstOrCreate(['name' => 'student',  'guard_name' => 'web']);

        // ----------------------------------------------------------------
        // 1. Users — 2 lecturers + 6 students
        // ----------------------------------------------------------------
        $lecturers = collect([
            ['name' => 'Dr. Ahmad Fadzil',   'email' => 'ahmad@portal.com'],
            ['name' => 'Dr. Siti Norzahara', 'email' => 'siti@portal.com'],
        ])->map(function ($data) use ($lecturerRole) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                ['name' => $data['name'], 'password' => bcrypt('password')]
            );
            $user->assignRole($lecturerRole);
            return $user;
        });

        $students = collect([
            ['name' => 'Ali Hassan',       'email' => 'ali@portal.com'],
            ['name' => 'Nurul Ain',        'email' => 'nurul@portal.com'],
            ['name' => 'Khairul Anwar',    'email' => 'khairul@portal.com'],
            ['name' => 'Farah Nadia',      'email' => 'farah@portal.com'],
            ['name' => 'Zulaikha Ramli',   'email' => 'zulaikha@portal.com'],
            ['name' => 'Hafiz Syafiq',     'email' => 'hafiz@portal.com'],
        ])->map(function ($data) use ($studentRole) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                ['name' => $data['name'], 'password' => bcrypt('password')]
            );
            $user->assignRole($studentRole);
            return $user;
        });

        // ----------------------------------------------------------------
        // 2. Subjects
        // ----------------------------------------------------------------
        $subjects = collect([
            ['name' => 'Introduction to Programming',  'code' => 'CS101'],
            ['name' => 'Data Structures & Algorithms', 'code' => 'CS201'],
            ['name' => 'Database Management Systems',  'code' => 'CS301'],
            ['name' => 'Web Application Development',  'code' => 'CS302'],
            ['name' => 'Software Engineering',         'code' => 'CS401'],
            ['name' => 'Computer Networks',            'code' => 'CS303'],
        ])->map(fn($d) => Subject::firstOrCreate(['code' => $d['code']], ['name' => $d['name']]));

        [$cs101, $cs201, $cs301, $cs302, $cs401, $cs303] = $subjects->values()->all();

        // ----------------------------------------------------------------
        // 3. Classrooms
        // ----------------------------------------------------------------
        [$lecturer1, $lecturer2] = $lecturers->values()->all();

        $classroom1 = Classroom::firstOrCreate(
            ['name' => 'CS Batch 2024 — Section A', 'lecturer_id' => $lecturer1->id],
            ['lecturer_id' => $lecturer1->id]
        );
        $classroom2 = Classroom::firstOrCreate(
            ['name' => 'CS Batch 2024 — Section B', 'lecturer_id' => $lecturer1->id],
            ['lecturer_id' => $lecturer1->id]
        );
        $classroom3 = Classroom::firstOrCreate(
            ['name' => 'IT Diploma — Morning Class', 'lecturer_id' => $lecturer2->id],
            ['lecturer_id' => $lecturer2->id]
        );

        // ----------------------------------------------------------------
        // 4. Attach subjects to classrooms
        // ----------------------------------------------------------------
        $classroom1->subjects()->sync([$cs101->id, $cs201->id, $cs301->id]);
        $classroom2->subjects()->sync([$cs302->id, $cs401->id]);
        $classroom3->subjects()->sync([$cs101->id, $cs303->id, $cs301->id]);

        // ----------------------------------------------------------------
        // 5. Enroll students into classrooms
        // ----------------------------------------------------------------
        [$ali, $nurul, $khairul, $farah, $zulaikha, $hafiz] = $students->values()->all();

        $classroom1->students()->sync([$ali->id, $nurul->id, $khairul->id, $farah->id]);
        $classroom2->students()->sync([$zulaikha->id, $hafiz->id, $ali->id]);
        $classroom3->students()->sync([$nurul->id, $farah->id, $zulaikha->id, $hafiz->id]);

        // ----------------------------------------------------------------
        // 6. Exams
        // ----------------------------------------------------------------
        $now = Carbon::now();

        // Exam 1 — published, window already open, MCQ + open_text
        $exam1 = Exam::firstOrCreate(
            ['title' => 'Midterm Exam — Introduction to Programming', 'classroom_id' => $classroom1->id],
            [
                'description'          => 'Covers variables, control flow, functions, and arrays.',
                'subject_id'           => $cs101->id,
                'created_by'           => $lecturer1->id,
                'duration_minutes'     => 60,
                'start_at'             => $now->copy()->subHours(2),
                'end_at'               => $now->copy()->addHours(4),
                'randomize_questions'  => false,
                'published'            => true,
            ]
        );

        // Exam 2 — published, scheduled for future
        $exam2 = Exam::firstOrCreate(
            ['title' => 'Final Exam — Data Structures', 'classroom_id' => $classroom1->id],
            [
                'description'          => 'Covers stacks, queues, trees, graphs, and sorting algorithms.',
                'subject_id'           => $cs201->id,
                'created_by'           => $lecturer1->id,
                'duration_minutes'     => 90,
                'start_at'             => $now->copy()->addDays(3),
                'end_at'               => $now->copy()->addDays(3)->addHours(3),
                'randomize_questions'  => true,
                'published'            => true,
            ]
        );

        // Exam 3 — draft (not published yet)
        $exam3 = Exam::firstOrCreate(
            ['title' => 'Quiz 1 — Web Application Development', 'classroom_id' => $classroom2->id],
            [
                'description'          => 'HTML, CSS basics and HTTP protocol overview.',
                'subject_id'           => $cs302->id,
                'created_by'           => $lecturer1->id,
                'duration_minutes'     => 30,
                'start_at'             => null,
                'end_at'               => null,
                'randomize_questions'  => false,
                'published'            => false,
            ]
        );

        // Exam 5 — published, currently open (Laravel quiz in classroom2)
        $exam5 = Exam::firstOrCreate(
            ['title' => 'Laravel Framework — Midterm Quiz', 'classroom_id' => $classroom2->id],
            [
                'description'         => 'Covers Laravel routing, Eloquent ORM, middleware, Artisan CLI, and the MVC pattern.',
                'subject_id'          => $cs302->id,
                'created_by'          => $lecturer1->id,
                'duration_minutes'    => 45,
                'start_at'            => $now->copy()->subHour(),
                'end_at'              => $now->copy()->addHours(5),
                'randomize_questions' => true,
                'published'           => true,
            ]
        );

        // Exam 4 — published, already closed (past)
        $exam4 = Exam::firstOrCreate(
            ['title' => 'Network Fundamentals Quiz', 'classroom_id' => $classroom3->id],
            [
                'description'          => 'OSI model, TCP/IP, subnetting basics.',
                'subject_id'           => $cs303->id,
                'created_by'           => $lecturer2->id,
                'duration_minutes'     => 45,
                'start_at'             => $now->copy()->subDays(2),
                'end_at'               => $now->copy()->subDays(1),
                'randomize_questions'  => false,
                'published'            => true,
            ]
        );

        // ----------------------------------------------------------------
        // 7. Questions & Options
        // ----------------------------------------------------------------

        // --- Exam 1 questions ---
        $this->seedExam1Questions($exam1);

        // --- Exam 2 questions ---
        $this->seedExam2Questions($exam2);

        // --- Exam 3 questions (draft) ---
        $this->seedExam3Questions($exam3);

        // --- Exam 4 questions ---
        $this->seedExam4Questions($exam4);

        // --- Exam 5 questions (Laravel) ---
        $this->seedExam5Questions($exam5);

        // ----------------------------------------------------------------
        // 8. Exam Attempts & Answers
        // ----------------------------------------------------------------

        // Ali — submitted attempt on exam1
        $this->seedAttempt($exam1, $ali, 'submitted', $now->copy()->subHour(), $now->copy()->subMinutes(10));

        // Nurul — graded attempt on exam1
        $this->seedAttempt($exam1, $nurul, 'graded', $now->copy()->subHours(2), $now->copy()->subHour());

        // Khairul — in_progress attempt on exam1 (started but not submitted)
        $this->seedAttemptInProgress($exam1, $khairul, $now->copy()->subMinutes(20));

        // classroom2 students — attempts on exam5 (Laravel quiz, open now)
        $this->seedAttempt($exam5, $zulaikha, 'submitted', $now->copy()->subMinutes(40), $now->copy()->subMinutes(5));
        $this->seedAttemptInProgress($exam5, $ali, $now->copy()->subMinutes(25));

        // All classroom3 students — submitted/graded on exam4 (past exam)
        $this->seedAttempt($exam4, $nurul,    'graded',    $now->copy()->subDays(2)->addMinutes(5),  $now->copy()->subDays(2)->addMinutes(40));
        $this->seedAttempt($exam4, $farah,    'submitted', $now->copy()->subDays(2)->addMinutes(10), $now->copy()->subDays(2)->addMinutes(44));
        $this->seedAttempt($exam4, $zulaikha, 'graded',    $now->copy()->subDays(2)->addMinutes(3),  $now->copy()->subDays(2)->addMinutes(42));

        $this->command->info('Dummy data seeded successfully!');
        $this->command->table(
            ['Role', 'Email', 'Password'],
            [
                ['lecturer', 'ahmad@portal.com',   'password'],
                ['lecturer', 'siti@portal.com',    'password'],
                ['student',  'ali@portal.com',     'password'],
                ['student',  'nurul@portal.com',   'password'],
                ['student',  'khairul@portal.com', 'password'],
                ['student',  'farah@portal.com',   'password'],
                ['student',  'zulaikha@portal.com','password'],
                ['student',  'hafiz@portal.com',   'password'],
            ]
        );
    }

    // ----------------------------------------------------------------
    // Helpers
    // ----------------------------------------------------------------

    private function seedExam1Questions(Exam $exam): void
    {
        if ($exam->questions()->count() > 0) return;

        // MCQ 1
        $q1 = Question::create([
            'exam_id' => $exam->id, 'order' => 1, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which of the following is a valid variable name in most programming languages?',
        ]);
        foreach ([
            ['body' => '2myVar',    'is_correct' => false, 'order' => 1],
            ['body' => 'my_var',    'is_correct' => true,  'order' => 2],
            ['body' => 'my-var',    'is_correct' => false, 'order' => 3],
            ['body' => 'my var',    'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q1->id] + $opt);
        }

        // MCQ 2
        $q2 = Question::create([
            'exam_id' => $exam->id, 'order' => 2, 'points' => 2, 'type' => 'mcq',
            'body'    => 'What is the output of: print(type(3.14)) in Python?',
        ]);
        foreach ([
            ['body' => "<class 'int'>",   'is_correct' => false, 'order' => 1],
            ['body' => "<class 'float'>", 'is_correct' => true,  'order' => 2],
            ['body' => "<class 'str'>",   'is_correct' => false, 'order' => 3],
            ['body' => "<class 'num'>",   'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q2->id] + $opt);
        }

        // MCQ 3
        $q3 = Question::create([
            'exam_id' => $exam->id, 'order' => 3, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which loop is guaranteed to execute at least once?',
        ]);
        foreach ([
            ['body' => 'for loop',        'is_correct' => false, 'order' => 1],
            ['body' => 'while loop',      'is_correct' => false, 'order' => 2],
            ['body' => 'do-while loop',   'is_correct' => true,  'order' => 3],
            ['body' => 'foreach loop',    'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q3->id] + $opt);
        }

        // Open text 1
        Question::create([
            'exam_id' => $exam->id, 'order' => 4, 'points' => 4, 'type' => 'open_text',
            'body'    => 'Explain the difference between a compiled language and an interpreted language. Give one example of each.',
        ]);

        // Open text 2
        Question::create([
            'exam_id' => $exam->id, 'order' => 5, 'points' => 3, 'type' => 'open_text',
            'body'    => 'Write a pseudocode algorithm to find the largest number in an array of integers.',
        ]);
    }

    private function seedExam2Questions(Exam $exam): void
    {
        if ($exam->questions()->count() > 0) return;

        $q1 = Question::create([
            'exam_id' => $exam->id, 'order' => 1, 'points' => 2, 'type' => 'mcq',
            'body'    => 'What is the time complexity of binary search?',
        ]);
        foreach ([
            ['body' => 'O(n)',       'is_correct' => false, 'order' => 1],
            ['body' => 'O(n²)',      'is_correct' => false, 'order' => 2],
            ['body' => 'O(log n)',   'is_correct' => true,  'order' => 3],
            ['body' => 'O(1)',       'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q1->id] + $opt);
        }

        $q2 = Question::create([
            'exam_id' => $exam->id, 'order' => 2, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which data structure operates on the LIFO principle?',
        ]);
        foreach ([
            ['body' => 'Queue',  'is_correct' => false, 'order' => 1],
            ['body' => 'Stack',  'is_correct' => true,  'order' => 2],
            ['body' => 'Tree',   'is_correct' => false, 'order' => 3],
            ['body' => 'Graph',  'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q2->id] + $opt);
        }

        Question::create([
            'exam_id' => $exam->id, 'order' => 3, 'points' => 5, 'type' => 'open_text',
            'body'    => 'Compare and contrast BFS (Breadth-First Search) and DFS (Depth-First Search). When would you prefer one over the other?',
        ]);
    }

    private function seedExam3Questions(Exam $exam): void
    {
        if ($exam->questions()->count() > 0) return;

        $q1 = Question::create([
            'exam_id' => $exam->id, 'order' => 1, 'points' => 1, 'type' => 'mcq',
            'body'    => 'Which HTTP method is used to submit form data to a server?',
        ]);
        foreach ([
            ['body' => 'GET',    'is_correct' => false, 'order' => 1],
            ['body' => 'POST',   'is_correct' => true,  'order' => 2],
            ['body' => 'DELETE', 'is_correct' => false, 'order' => 3],
            ['body' => 'HEAD',   'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q1->id] + $opt);
        }

        Question::create([
            'exam_id' => $exam->id, 'order' => 2, 'points' => 3, 'type' => 'open_text',
            'body'    => 'Describe the purpose of CSS box model and its components.',
        ]);
    }

    private function seedExam4Questions(Exam $exam): void
    {
        if ($exam->questions()->count() > 0) return;

        $q1 = Question::create([
            'exam_id' => $exam->id, 'order' => 1, 'points' => 2, 'type' => 'mcq',
            'body'    => 'How many layers does the OSI model have?',
        ]);
        foreach ([
            ['body' => '4', 'is_correct' => false, 'order' => 1],
            ['body' => '5', 'is_correct' => false, 'order' => 2],
            ['body' => '6', 'is_correct' => false, 'order' => 3],
            ['body' => '7', 'is_correct' => true,  'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q1->id] + $opt);
        }

        $q2 = Question::create([
            'exam_id' => $exam->id, 'order' => 2, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which protocol is responsible for assigning IP addresses dynamically?',
        ]);
        foreach ([
            ['body' => 'DNS',   'is_correct' => false, 'order' => 1],
            ['body' => 'DHCP',  'is_correct' => true,  'order' => 2],
            ['body' => 'FTP',   'is_correct' => false, 'order' => 3],
            ['body' => 'SMTP',  'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q2->id] + $opt);
        }

        $q3 = Question::create([
            'exam_id' => $exam->id, 'order' => 3, 'points' => 2, 'type' => 'mcq',
            'body'    => 'What does TCP stand for?',
        ]);
        foreach ([
            ['body' => 'Transfer Control Protocol',      'is_correct' => false, 'order' => 1],
            ['body' => 'Transmission Control Protocol',  'is_correct' => true,  'order' => 2],
            ['body' => 'Transmission Communication Protocol', 'is_correct' => false, 'order' => 3],
            ['body' => 'Transfer Communication Protocol','is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q3->id] + $opt);
        }

        Question::create([
            'exam_id' => $exam->id, 'order' => 4, 'points' => 4, 'type' => 'open_text',
            'body'    => 'Explain the difference between TCP and UDP. Give a real-world use case for each.',
        ]);
    }

    private function seedExam5Questions(Exam $exam): void
    {
        if ($exam->questions()->count() > 0) return;

        // MCQ 1 — Routing
        $q1 = Question::create([
            'exam_id' => $exam->id, 'order' => 1, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which file in Laravel is used to define web routes?',
        ]);
        foreach ([
            ['body' => 'routes/api.php',     'is_correct' => false, 'order' => 1],
            ['body' => 'routes/web.php',     'is_correct' => true,  'order' => 2],
            ['body' => 'app/Http/routes.php','is_correct' => false, 'order' => 3],
            ['body' => 'config/routes.php',  'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q1->id] + $opt);
        }

        // MCQ 2 — Artisan
        $q2 = Question::create([
            'exam_id' => $exam->id, 'order' => 2, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which Artisan command creates a new Eloquent model?',
        ]);
        foreach ([
            ['body' => 'php artisan make:controller', 'is_correct' => false, 'order' => 1],
            ['body' => 'php artisan make:model',      'is_correct' => true,  'order' => 2],
            ['body' => 'php artisan model:create',    'is_correct' => false, 'order' => 3],
            ['body' => 'php artisan create:model',    'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q2->id] + $opt);
        }

        // MCQ 3 — Eloquent
        $q3 = Question::create([
            'exam_id' => $exam->id, 'order' => 3, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which Eloquent method retrieves all records from a database table?',
        ]);
        foreach ([
            ['body' => 'Model::get()',    'is_correct' => false, 'order' => 1],
            ['body' => 'Model::find()',   'is_correct' => false, 'order' => 2],
            ['body' => 'Model::all()',    'is_correct' => true,  'order' => 3],
            ['body' => 'Model::fetch()',  'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q3->id] + $opt);
        }

        // MCQ 4 — Middleware
        $q4 = Question::create([
            'exam_id' => $exam->id, 'order' => 4, 'points' => 2, 'type' => 'mcq',
            'body'    => 'What is the purpose of middleware in Laravel?',
        ]);
        foreach ([
            ['body' => 'To define database relationships',               'is_correct' => false, 'order' => 1],
            ['body' => 'To filter HTTP requests entering the application','is_correct' => true,  'order' => 2],
            ['body' => 'To compile Blade templates into PHP',             'is_correct' => false, 'order' => 3],
            ['body' => 'To manage job queues',                            'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q4->id] + $opt);
        }

        // MCQ 5 — Migrations
        $q5 = Question::create([
            'exam_id' => $exam->id, 'order' => 5, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which Artisan command runs all pending database migrations?',
        ]);
        foreach ([
            ['body' => 'php artisan db:migrate',      'is_correct' => false, 'order' => 1],
            ['body' => 'php artisan migrate',         'is_correct' => true,  'order' => 2],
            ['body' => 'php artisan migration:run',   'is_correct' => false, 'order' => 3],
            ['body' => 'php artisan migrate:fresh',   'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q5->id] + $opt);
        }

        // MCQ 6 — Blade
        $q6 = Question::create([
            'exam_id' => $exam->id, 'order' => 6, 'points' => 2, 'type' => 'mcq',
            'body'    => 'Which Blade directive is used to extend a parent layout?',
        ]);
        foreach ([
            ['body' => '@include',  'is_correct' => false, 'order' => 1],
            ['body' => '@layout',   'is_correct' => false, 'order' => 2],
            ['body' => '@extends',  'is_correct' => true,  'order' => 3],
            ['body' => '@parent',   'is_correct' => false, 'order' => 4],
        ] as $opt) {
            QuestionOption::create(['question_id' => $q6->id] + $opt);
        }

        // Open text 1 — MVC
        Question::create([
            'exam_id' => $exam->id, 'order' => 7, 'points' => 4, 'type' => 'open_text',
            'body'    => 'Explain the MVC (Model-View-Controller) pattern as implemented in Laravel. Describe the role of each component and give a brief example.',
        ]);

        // Open text 2 — Eloquent relationships
        Question::create([
            'exam_id' => $exam->id, 'order' => 8, 'points' => 4, 'type' => 'open_text',
            'body'    => 'Describe two types of Eloquent relationships in Laravel (e.g. hasMany, belongsTo, belongsToMany). Give a real-world example for each.',
        ]);
    }

    /**
     * Create a submitted or graded attempt with all answers filled in.
     */
    private function seedAttempt(Exam $exam, User $student, string $status, Carbon $startedAt, Carbon $submittedAt): void
    {
        $existing = ExamAttempt::where('exam_id', $exam->id)->where('student_id', $student->id)->first();
        if ($existing) return;

        $questions  = $exam->questions()->with('options')->orderBy('order')->get();
        $questionIds = $questions->pluck('id')->toArray();

        $mcqScore  = 0;
        $maxScore  = $questions->sum('points');

        $attempt = ExamAttempt::create([
            'exam_id'        => $exam->id,
            'student_id'     => $student->id,
            'started_at'     => $startedAt,
            'submitted_at'   => $submittedAt,
            'status'         => $status,
            'question_order' => json_encode($questionIds),
            'max_score'      => $maxScore,
            'score'          => null,
        ]);

        $openTextAnswers = [
            // exam1 open text sample answers
            'Explain the difference between a compiled language' =>
                'A compiled language (e.g. C++) is translated entirely into machine code before execution, resulting in faster runtime. An interpreted language (e.g. Python) is executed line-by-line by an interpreter, which is more flexible but generally slower.',
            'Write a pseudocode algorithm to find the largest number' =>
                "SET max = array[0]\nFOR each element in array:\n  IF element > max THEN\n    SET max = element\nRETURN max",
            // exam4 open text sample answers
            'Explain the difference between TCP and UDP' =>
                'TCP is a connection-oriented protocol that guarantees delivery through acknowledgements and retransmission (e.g. web browsing, file transfer). UDP is connectionless and faster but does not guarantee delivery (e.g. video streaming, online gaming).',
            'Compare and contrast BFS' =>
                'BFS uses a queue and explores all neighbours level by level — good for finding shortest paths. DFS uses a stack/recursion and explores as deep as possible before backtracking — good for topological sorting or detecting cycles.',
            // exam5 open text sample answers
            'Explain the MVC' =>
                'In Laravel, MVC separates the application into three layers. The Model (Eloquent) handles database interactions. The View (Blade templates) renders the HTML. The Controller processes requests, calls the model, and returns a view. For example, a UserController fetches users via the User model and passes them to a users/index.blade.php view.',
            'Describe two types of Eloquent relationships' =>
                'hasMany: A User hasMany Posts — one user can write many posts. Defined as return $this->hasMany(Post::class) in the User model. belongsToMany: A Student belongsToMany Classrooms through a pivot table. This is used for many-to-many relationships where both sides can have multiple records on the other side.',
        ];

        foreach ($questions as $question) {
            if ($question->type === 'mcq') {
                $correctOption = $question->options->firstWhere('is_correct', true);
                // Simulate ~75% correct rate
                $pickedOption = (rand(1, 4) <= 3) ? $correctOption : $question->options->firstWhere('is_correct', false);

                $isCorrect     = $pickedOption?->id === $correctOption?->id;
                $pointsAwarded = $isCorrect ? $question->points : 0;
                $mcqScore     += $pointsAwarded;

                AttemptAnswer::create([
                    'attempt_id'         => $attempt->id,
                    'question_id'        => $question->id,
                    'selected_option_id' => $pickedOption?->id,
                    'open_text_answer'   => null,
                    'is_correct'         => $isCorrect,
                    'points_awarded'     => $pointsAwarded,
                    'grader_comment'     => null,
                    'graded_at'          => $submittedAt,
                ]);
            } else {
                // Find matching sample answer
                $answerText = 'No answer provided.';
                foreach ($openTextAnswers as $keyword => $sampleAnswer) {
                    if (str_contains($question->body, substr($keyword, 0, 20))) {
                        $answerText = $sampleAnswer;
                        break;
                    }
                }

                $openPoints  = ($status === 'graded') ? (int) round($question->points * 0.8) : null;
                $mcqScore   += ($status === 'graded') ? $openPoints : 0;

                AttemptAnswer::create([
                    'attempt_id'         => $attempt->id,
                    'question_id'        => $question->id,
                    'selected_option_id' => null,
                    'open_text_answer'   => $answerText,
                    'is_correct'         => null,
                    'points_awarded'     => $openPoints,
                    'grader_comment'     => ($status === 'graded') ? 'Good explanation. Could add more examples.' : null,
                    'graded_at'          => ($status === 'graded') ? $submittedAt->copy()->addMinutes(30) : null,
                ]);
            }
        }

        // Update final score
        $finalScore = ($status === 'graded') ? $mcqScore : $mcqScore;
        $attempt->update(['score' => $finalScore]);
    }

    /**
     * Create an in-progress attempt (started but not submitted, partial answers).
     */
    private function seedAttemptInProgress(Exam $exam, User $student, Carbon $startedAt): void
    {
        $existing = ExamAttempt::where('exam_id', $exam->id)->where('student_id', $student->id)->first();
        if ($existing) return;

        $questions   = $exam->questions()->with('options')->orderBy('order')->get();
        $questionIds = $questions->pluck('id')->toArray();

        $attempt = ExamAttempt::create([
            'exam_id'        => $exam->id,
            'student_id'     => $student->id,
            'started_at'     => $startedAt,
            'submitted_at'   => null,
            'status'         => 'in_progress',
            'question_order' => json_encode($questionIds),
            'max_score'      => null,
            'score'          => null,
        ]);

        // Only answer the first MCQ question
        $firstMcq = $questions->firstWhere('type', 'mcq');
        if ($firstMcq) {
            $option = $firstMcq->options->first();
            AttemptAnswer::create([
                'attempt_id'         => $attempt->id,
                'question_id'        => $firstMcq->id,
                'selected_option_id' => $option?->id,
                'open_text_answer'   => null,
                'is_correct'         => null,
                'points_awarded'     => null,
                'grader_comment'     => null,
                'graded_at'          => null,
            ]);
        }
    }
}
