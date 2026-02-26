<?php

namespace App\Http\Controllers;

use App\Models\Classroom;
use App\Models\Exam;
use App\Models\ExamAttempt;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        if ($user->hasRole('admin')) {
            $stats = [
                'total_users'      => User::count(),
                'total_lecturers'  => User::role('lecturer')->count(),
                'total_students'   => User::role('student')->count(),
                'total_classrooms' => Classroom::count(),
                'total_exams'      => Exam::count(),
            ];
        } elseif ($user->hasRole('lecturer')) {
            $stats = [
                'my_classrooms'    => Classroom::where('lecturer_id', $user->id)->count(),
                'my_exams'         => Exam::where('created_by', $user->id)->count(),
                'published_exams'  => Exam::where('created_by', $user->id)->where('published', true)->count(),
                'pending_grading'  => ExamAttempt::whereHas('exam', fn ($q) => $q->where('created_by', $user->id))
                    ->where('status', 'submitted')
                    ->whereHas('answers', fn ($q) => $q->whereNull('points_awarded')->whereHas('question', fn ($q) => $q->where('type', 'open_text')))
                    ->count(),
            ];
        } else {
            // Student
            $classroomIds = $user->classroomsAsStudent()->pluck('classrooms.id');
            $stats = [
                'enrolled_classrooms' => $classroomIds->count(),
                'available_exams'     => Exam::whereIn('classroom_id', $classroomIds)->available()->count(),
                'completed_exams'     => ExamAttempt::where('student_id', $user->id)
                    ->whereIn('status', ['submitted', 'graded'])->count(),
                'in_progress_exams'   => ExamAttempt::where('student_id', $user->id)
                    ->where('status', 'in_progress')->count(),
            ];
        }

        return Inertia::render('dashboard', [
            'stats' => $stats,
        ]);
    }
}
