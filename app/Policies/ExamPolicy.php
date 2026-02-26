<?php

namespace App\Policies;

use App\Models\Exam;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ExamPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('admin') || $user->hasRole('lecturer');
    }

    public function view(User $user, Exam $exam): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('lecturer')) {
            return $exam->created_by === $user->id;
        }

        // Student: must be enrolled in the exam's classroom
        return DB::table('classroom_student')
            ->where('user_id', $user->id)
            ->where('classroom_id', $exam->classroom_id)
            ->exists();
    }

    public function create(User $user): bool
    {
        return $user->hasRole('lecturer') || $user->hasRole('admin');
    }

    public function update(User $user, Exam $exam): bool
    {
        return $user->hasRole('admin') || $exam->created_by === $user->id;
    }

    public function delete(User $user, Exam $exam): bool
    {
        return $user->hasRole('admin') || $exam->created_by === $user->id;
    }

    public function attempt(User $user, Exam $exam): bool
    {
        if (! $user->hasRole('student')) {
            return false;
        }

        // Must be enrolled
        $enrolled = DB::table('classroom_student')
            ->where('user_id', $user->id)
            ->where('classroom_id', $exam->classroom_id)
            ->exists();

        if (! $enrolled || ! $exam->published) {
            return false;
        }

        // Must be within scheduling window
        $now = now();
        if ($exam->start_at && $now->lt($exam->start_at)) {
            return false;
        }
        if ($exam->end_at && $now->gt($exam->end_at)) {
            return false;
        }

        // No already-submitted attempt
        return ! $exam->attempts()
            ->where('student_id', $user->id)
            ->whereIn('status', ['submitted', 'graded'])
            ->exists();
    }
}
