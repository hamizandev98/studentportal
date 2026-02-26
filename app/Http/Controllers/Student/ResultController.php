<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\ExamAttempt;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ResultController extends Controller
{
    public function index(Request $request): Response
    {
        $attempts = ExamAttempt::where('student_id', $request->user()->id)
            ->whereIn('status', ['submitted', 'graded'])
            ->with(['exam.subject', 'exam.classroom'])
            ->latest('submitted_at')
            ->get();

        return Inertia::render('student/results/index', [
            'attempts' => $attempts,
        ]);
    }

    public function show(Request $request, ExamAttempt $attempt): Response
    {
        abort_if($attempt->student_id !== $request->user()->id, 403);

        $questions = $attempt->exam->questions()->with([
            'options',
            'answers' => fn ($q) => $q->where('attempt_id', $attempt->id),
        ])->get()->map(function ($question) {
            $question->answer = $question->answers->first();
            unset($question->answers);

            return $question;
        });

        return Inertia::render('student/results/show', [
            'attempt'   => $attempt->load(['exam.subject', 'exam.classroom', 'student']),
            'questions' => $questions,
        ]);
    }
}
