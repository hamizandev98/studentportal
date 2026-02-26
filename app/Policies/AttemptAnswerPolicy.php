<?php

namespace App\Policies;

use App\Models\AttemptAnswer;
use App\Models\User;

class AttemptAnswerPolicy
{
    public function grade(User $user, AttemptAnswer $answer): bool
    {
        return $user->hasRole('lecturer')
            && $answer->attempt->exam->created_by === $user->id;
    }
}
