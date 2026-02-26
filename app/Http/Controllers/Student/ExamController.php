<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExamController extends Controller
{
    public function index(Request $request): Response
    {
        $classroomIds = $request->user()->classroomsAsStudent()->pluck('classrooms.id');

        $exams = Exam::whereIn('classroom_id', $classroomIds)
            ->where('published', true)
            ->with(['subject', 'classroom'])
            ->withCount('questions')
            ->latest()
            ->get()
            ->map(function (Exam $exam) use ($request) {
                $exam->attempt = $exam->attempts()
                    ->where('student_id', $request->user()->id)
                    ->first();

                return $exam;
            });

        return Inertia::render('student/exams/index', [
            'exams' => $exams,
        ]);
    }

    public function show(Request $request, Exam $exam): Response
    {
        // Ensure student is enrolled
        abort_unless(
            $request->user()->classroomsAsStudent()->where('classrooms.id', $exam->classroom_id)->exists(),
            403
        );

        $attempt = $exam->attempts()->where('student_id', $request->user()->id)->first();

        // If there's an in-progress attempt, redirect straight to exam
        if ($attempt && $attempt->status === 'in_progress') {
            return redirect()->route('student.exams.attempt.show', $exam);
        }

        return Inertia::render('student/exams/show', [
            'exam'            => $exam->load(['subject', 'classroom']),
            'attempt'         => $attempt,
            'questionsCount'  => $exam->questions()->count(),
        ]);
    }
}
