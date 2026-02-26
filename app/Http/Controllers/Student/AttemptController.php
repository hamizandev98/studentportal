<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\AttemptAnswer;
use App\Models\Exam;
use App\Models\ExamAttempt;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AttemptController extends Controller
{
    public function start(Request $request, Exam $exam): RedirectResponse
    {
        $user = $request->user();

        // Must be enrolled
        abort_unless(
            $user->classroomsAsStudent()->where('classrooms.id', $exam->classroom_id)->exists(),
            403
        );
        abort_unless($exam->published, 403, 'Exam is not published.');

        // Check scheduling window
        if ($exam->start_at && now()->lt($exam->start_at)) {
            return redirect()->back()->with('error', 'Exam has not started yet.');
        }
        if ($exam->end_at && now()->gt($exam->end_at)) {
            return redirect()->back()->with('error', 'Exam window has closed.');
        }

        // Check for existing attempt
        $existing = $exam->attempts()->where('student_id', $user->id)->first();
        if ($existing) {
            if ($existing->status !== 'in_progress') {
                return redirect()->route('student.results.show', $existing);
            }

            return redirect()->route('student.exams.attempt.show', $exam);
        }

        // Build question order
        $questionIds = $exam->questions()->pluck('id')->toArray();
        if ($exam->randomize_questions) {
            shuffle($questionIds);
        }

        ExamAttempt::create([
            'exam_id'        => $exam->id,
            'student_id'     => $user->id,
            'started_at'     => now(),
            'status'         => 'in_progress',
            'question_order' => $questionIds,
            'max_score'      => $exam->questions()->sum('points'),
        ]);

        return redirect()->route('student.exams.attempt.show', $exam);
    }

    public function show(Request $request, Exam $exam): Response|RedirectResponse
    {
        $user = $request->user();

        $attempt = $exam->attempts()->where('student_id', $user->id)->firstOrFail();

        // Auto-submit if time expired
        $elapsed  = $attempt->started_at->diffInSeconds(now());
        $timeLimit = $exam->duration_minutes * 60;

        if ($attempt->status === 'in_progress' && $elapsed >= $timeLimit) {
            $this->doSubmit($attempt, $exam);

            return redirect()->route('student.results.show', $attempt);
        }

        if ($attempt->status !== 'in_progress') {
            return redirect()->route('student.results.show', $attempt);
        }

        $questionOrder = $attempt->question_order ?? $exam->questions()->pluck('id')->toArray();

        $savedAnswers = $attempt->answers()->get()->keyBy('question_id');

        $questions = $exam->questions()->with('options')->get()
            ->sortBy(fn ($q) => array_search($q->id, $questionOrder))
            ->values()
            ->map(function ($q) use ($savedAnswers) {
                $q->saved_answer = $savedAnswers->get($q->id);

                return $q;
            });

        return Inertia::render('student/exams/attempt', [
            'exam'                 => $exam->load('classroom'),
            'attempt'              => $attempt,
            'questions'            => $questions,
            'timeRemainingSeconds' => max(0, $timeLimit - (int) $elapsed),
        ]);
    }

    public function saveAnswer(Request $request, Exam $exam): \Illuminate\Http\JsonResponse
    {
        $user    = $request->user();
        $attempt = $exam->attempts()->where('student_id', $user->id)
            ->where('status', 'in_progress')
            ->firstOrFail();

        // Server-side time check
        $elapsed = $attempt->started_at->diffInSeconds(now());
        if ($elapsed > $exam->duration_minutes * 60 + 30) { // 30s grace
            $this->doSubmit($attempt, $exam);

            return response()->json(['expired' => true]);
        }

        $data = $request->validate([
            'question_id'        => ['required', 'exists:questions,id'],
            'selected_option_id' => ['nullable', 'exists:question_options,id'],
            'open_text_answer'   => ['nullable', 'string', 'max:5000'],
        ]);

        AttemptAnswer::updateOrCreate(
            ['attempt_id' => $attempt->id, 'question_id' => $data['question_id']],
            [
                'selected_option_id' => $data['selected_option_id'] ?? null,
                'open_text_answer'   => $data['open_text_answer'] ?? null,
            ]
        );

        return response()->json(['saved' => true]);
    }

    public function submit(Request $request, Exam $exam): RedirectResponse
    {
        $attempt = $exam->attempts()
            ->where('student_id', $request->user()->id)
            ->where('status', 'in_progress')
            ->firstOrFail();

        $this->doSubmit($attempt, $exam);

        return redirect()->route('student.results.show', $attempt)->with('success', 'Exam submitted!');
    }

    private function doSubmit(ExamAttempt $attempt, Exam $exam): void
    {
        DB::transaction(function () use ($attempt, $exam) {
            // Auto-grade MCQ answers
            $score = 0;
            $answers = $attempt->answers()->with(['question.options', 'selectedOption'])->get();

            foreach ($answers as $answer) {
                if ($answer->question->type === 'mcq' && $answer->selected_option_id) {
                    $correctOption = $answer->question->options->firstWhere('is_correct', true);
                    $isCorrect = $correctOption && $correctOption->id === $answer->selected_option_id;

                    $answer->update([
                        'is_correct'      => $isCorrect,
                        'points_awarded'  => $isCorrect ? $answer->question->points : 0,
                    ]);

                    $score += $isCorrect ? $answer->question->points : 0;
                }
            }

            // Determine status: if there are open_text questions, status = submitted (needs grading)
            // Otherwise, status = graded
            $hasOpenText = $exam->questions()->where('type', 'open_text')->exists();

            $attempt->update([
                'submitted_at' => now(),
                'score'        => $score,
                'status'       => $hasOpenText ? 'submitted' : 'graded',
            ]);
        });
    }
}
