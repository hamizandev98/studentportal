<?php

namespace App\Http\Controllers\Lecturer;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Exam;
use App\Models\Subject;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExamController extends Controller
{
    public function index(Request $request): Response
    {
        $exams = Exam::where('created_by', $request->user()->id)
            ->with(['subject', 'classroom'])
            ->withCount(['questions', 'attempts'])
            ->latest()
            ->paginate(15);

        return Inertia::render('lecturer/exams/index', [
            'exams' => $exams,
        ]);
    }

    public function create(): Response
    {
        $classrooms = Classroom::where('lecturer_id', auth()->id())->with('subjects')->get();

        return Inertia::render('lecturer/exams/create', [
            'classrooms' => $classrooms,
            'subjects'   => Subject::orderBy('name')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title'               => ['required', 'string', 'max:200'],
            'description'         => ['nullable', 'string'],
            'subject_id'          => ['required', 'exists:subjects,id'],
            'classroom_id'        => ['required', 'exists:classrooms,id'],
            'duration_minutes'    => ['required', 'integer', 'min:5', 'max:480'],
            'start_at'            => ['nullable', 'date'],
            'end_at'              => ['nullable', 'date', 'after:start_at'],
            'randomize_questions' => ['boolean'],
            'published'           => ['boolean'],
        ]);

        $exam = Exam::create([...$data, 'created_by' => $request->user()->id]);

        return redirect()->route('lecturer.exams.show', $exam)->with('success', 'Exam created. Add questions below.');
    }

    public function show(Exam $exam): Response
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $exam->load(['subject', 'classroom', 'questions.options']);

        return Inertia::render('lecturer/exams/show', [
            'exam'      => $exam,
            'questions' => $exam->questions,
        ]);
    }

    public function edit(Exam $exam): Response
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        return Inertia::render('lecturer/exams/edit', [
            'exam'       => $exam,
            'classrooms' => Classroom::where('lecturer_id', auth()->id())->with('subjects')->get(),
            'subjects'   => Subject::orderBy('name')->get(),
        ]);
    }

    public function update(Request $request, Exam $exam): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $data = $request->validate([
            'title'               => ['required', 'string', 'max:200'],
            'description'         => ['nullable', 'string'],
            'subject_id'          => ['required', 'exists:subjects,id'],
            'classroom_id'        => ['required', 'exists:classrooms,id'],
            'duration_minutes'    => ['required', 'integer', 'min:5', 'max:480'],
            'start_at'            => ['nullable', 'date'],
            'end_at'              => ['nullable', 'date', 'after:start_at'],
            'randomize_questions' => ['boolean'],
            'published'           => ['boolean'],
        ]);

        $exam->update($data);

        return redirect()->route('lecturer.exams.show', $exam)->with('success', 'Exam updated.');
    }

    public function destroy(Exam $exam): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $exam->delete();

        return redirect()->route('lecturer.exams.index')->with('success', 'Exam deleted.');
    }

    public function publish(Exam $exam): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $exam->update(['published' => true]);

        return redirect()->back()->with('success', 'Exam published.');
    }

    public function unpublish(Exam $exam): RedirectResponse
    {
        abort_if($exam->created_by !== auth()->id(), 403);

        $exam->update(['published' => false]);

        return redirect()->back()->with('success', 'Exam unpublished.');
    }
}
