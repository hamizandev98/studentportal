<?php

namespace App\Http\Controllers\Lecturer;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\Question;
use App\Models\QuestionOption;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class QuestionOptionController extends Controller
{
    public function store(Request $request, Exam $exam, Question $question): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $data = $request->validate([
            'body'       => ['required', 'string', 'max:500'],
            'is_correct' => ['boolean'],
            'order'      => ['integer', 'min:0'],
        ]);

        if (! empty($data['is_correct'])) {
            $question->options()->update(['is_correct' => false]);
        }

        $data['order'] ??= $question->options()->max('order') + 1;

        $question->options()->create($data);

        return redirect()->route('lecturer.exams.show', $exam)->with('success', 'Option added.');
    }

    public function update(Request $request, Exam $exam, Question $question, QuestionOption $option): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $data = $request->validate([
            'body'       => ['required', 'string', 'max:500'],
            'is_correct' => ['boolean'],
            'order'      => ['integer', 'min:0'],
        ]);

        if (! empty($data['is_correct'])) {
            $question->options()->where('id', '!=', $option->id)->update(['is_correct' => false]);
        }

        $option->update($data);

        return redirect()->route('lecturer.exams.show', $exam)->with('success', 'Option updated.');
    }

    public function destroy(Exam $exam, Question $question, QuestionOption $option): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $option->delete();

        return redirect()->route('lecturer.exams.show', $exam)->with('success', 'Option deleted.');
    }
}
