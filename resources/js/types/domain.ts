import type { User } from './auth';

export type Classroom = {
    id: number;
    name: string;
    lecturer_id: number | null;
    lecturer?: User;
    students?: User[];
    subjects?: Subject[];
    students_count?: number;
    created_at: string;
    updated_at: string;
};

export type Subject = {
    id: number;
    name: string;
    code: string;
    created_at: string;
    updated_at: string;
};

export type Exam = {
    id: number;
    title: string;
    description: string | null;
    subject_id: number;
    classroom_id: number;
    created_by: number;
    duration_minutes: number;
    start_at: string | null;
    end_at: string | null;
    randomize_questions: boolean;
    published: boolean;
    subject?: Subject;
    classroom?: Classroom;
    questions?: Question[];
    questions_count?: number;
    attempts_count?: number;
    created_at: string;
    updated_at: string;
};

export type Question = {
    id: number;
    exam_id: number;
    body: string;
    type: 'mcq' | 'open_text';
    order: number;
    points: number;
    options?: QuestionOption[];
    answer?: AttemptAnswer;
    saved_answer?: AttemptAnswer;
    created_at: string;
    updated_at: string;
};

export type QuestionOption = {
    id: number;
    question_id: number;
    body: string;
    is_correct: boolean;
    order: number;
};

export type ExamAttempt = {
    id: number;
    exam_id: number;
    student_id: number;
    started_at: string | null;
    submitted_at: string | null;
    score: number | null;
    max_score: number | null;
    status: 'in_progress' | 'submitted' | 'graded';
    question_order: number[] | null;
    exam?: Exam;
    student?: User;
    answers_count?: number;
    open_text_pending?: number;
    created_at: string;
    updated_at: string;
};

export type AttemptAnswer = {
    id: number;
    attempt_id: number;
    question_id: number;
    selected_option_id: number | null;
    open_text_answer: string | null;
    is_correct: boolean | null;
    points_awarded: number | null;
    grader_comment: string | null;
    graded_at: string | null;
};

export type PaginatedData<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    next_page_url: string | null;
    prev_page_url: string | null;
};
