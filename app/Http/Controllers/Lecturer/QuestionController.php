<?php

namespace App\Http\Controllers\Lecturer;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\Question;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    public function store(Request $request, Exam $exam): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $data = $request->validate([
            'body'   => ['required', 'string'],
            'type'   => ['required', 'in:mcq,open_text'],
            'points' => ['required', 'integer', 'min:1', 'max:100'],
            'order'  => ['integer', 'min:0'],
        ]);

        $data['order'] ??= $exam->questions()->max('order') + 1;

        $exam->questions()->create($data);

        return redirect()->route('lecturer.exams.show', $exam)->with('success', 'Question added.');
    }

    public function update(Request $request, Exam $exam, Question $question): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $data = $request->validate([
            'body'   => ['required', 'string'],
            'type'   => ['required', 'in:mcq,open_text'],
            'points' => ['required', 'integer', 'min:1', 'max:100'],
            'order'  => ['integer', 'min:0'],
        ]);

        $question->update($data);

        return redirect()->route('lecturer.exams.show', $exam)->with('success', 'Question updated.');
    }

    public function destroy(Exam $exam, Question $question): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $question->delete();

        return redirect()->route('lecturer.exams.show', $exam)->with('success', 'Question deleted.');
    }
}
