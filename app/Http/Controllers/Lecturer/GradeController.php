<?php

namespace App\Http\Controllers\Lecturer;

use App\Http\Controllers\Controller;
use App\Models\AttemptAnswer;
use App\Models\ExamAttempt;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class GradeController extends Controller
{
    public function update(Request $request, ExamAttempt $attempt, AttemptAnswer $answer): RedirectResponse
    {
        abort_if($attempt->exam->created_by !== auth()->id(), 403);
        abort_if($answer->attempt_id !== $attempt->id, 404);

        $maxPoints = $answer->question->points;

        $data = $request->validate([
            'points_awarded'  => ['required', 'integer', 'min:0', "max:{$maxPoints}"],
            'grader_comment'  => ['nullable', 'string', 'max:1000'],
        ]);

        $answer->update([
            'points_awarded' => $data['points_awarded'],
            'grader_comment' => $data['grader_comment'],
            'graded_at'      => now(),
        ]);

        // Check if all open_text answers for this attempt are now graded
        $pendingOpenText = $attempt->answers()
            ->whereHas('question', fn ($q) => $q->where('type', 'open_text'))
            ->whereNull('graded_at')
            ->count();

        if ($pendingOpenText === 0) {
            $totalScore = $attempt->answers()->sum('points_awarded');
            $attempt->update([
                'score'  => $totalScore,
                'status' => 'graded',
            ]);
        }

        return redirect()->back()->with('success', 'Answer graded.');
    }
}
