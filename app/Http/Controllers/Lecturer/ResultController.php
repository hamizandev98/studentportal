<?php

namespace App\Http\Controllers\Lecturer;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\ExamAttempt;
use Inertia\Inertia;
use Inertia\Response;

class ResultController extends Controller
{
    public function show(Exam $exam): Response
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $attempts = $exam->attempts()
            ->with('student')
            ->withCount([
                'answers',
                'answers as open_text_pending' => fn ($q) => $q->whereNull('points_awarded')
                    ->whereHas('question', fn ($q) => $q->where('type', 'open_text')),
            ])
            ->latest()
            ->get();

        $submitted = $attempts->whereIn('status', ['submitted', 'graded']);
        $stats = [
            'total_attempts'   => $attempts->count(),
            'submitted'        => $submitted->count(),
            'average_score'    => $submitted->count()
                ? round($submitted->avg(fn ($a) => $a->max_score ? ($a->score / $a->max_score) * 100 : 0), 1)
                : null,
            'highest_score'    => $submitted->max('score'),
            'lowest_score'     => $submitted->min('score'),
        ];

        return Inertia::render('lecturer/results/show', [
            'exam'     => $exam->load(['subject', 'classroom']),
            'attempts' => $attempts,
            'stats'    => $stats,
        ]);
    }

    public function attempt(Exam $exam, ExamAttempt $attempt): Response
    {
        abort_if($exam->created_by !== auth()->id(), 403);
        abort_if($attempt->exam_id !== $exam->id, 404);

        $questions = $exam->questions()->with([
            'options',
            'answers' => fn ($q) => $q->where('attempt_id', $attempt->id),
        ])->get()->map(function ($question) {
            $question->answer = $question->answers->first();
            unset($question->answers);

            return $question;
        });

        return Inertia::render('lecturer/results/attempt', [
            'exam'      => $exam->load('classroom'),
            'attempt'   => $attempt->load('student'),
            'questions' => $questions,
        ]);
    }
}
