<?php

namespace App\Policies;

use App\Models\Classroom;
use App\Models\User;

class ClassroomPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('admin') || $user->hasRole('lecturer');
    }

    public function view(User $user, Classroom $classroom): bool
    {
        return $user->hasRole('admin')
            || $classroom->lecturer_id === $user->id
            || $user->classroomsAsStudent()->where('classrooms.id', $classroom->id)->exists();
    }

    public function create(User $user): bool
    {
        return $user->hasRole('admin') || $user->hasRole('lecturer');
    }

    public function update(User $user, Classroom $classroom): bool
    {
        return $user->hasRole('admin') || $classroom->lecturer_id === $user->id;
    }

    public function delete(User $user, Classroom $classroom): bool
    {
        return $user->hasRole('admin') || $classroom->lecturer_id === $user->id;
    }
}
