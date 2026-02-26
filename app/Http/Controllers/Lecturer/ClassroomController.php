<?php

namespace App\Http\Controllers\Lecturer;

use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClassroomController extends Controller
{
    public function index(Request $request): Response
    {
        $classrooms = Classroom::where('lecturer_id', $request->user()->id)
            ->withCount('students')
            ->with('subjects')
            ->latest()
            ->paginate(12);

        return Inertia::render('lecturer/classrooms/index', [
            'classrooms' => $classrooms,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('lecturer/classrooms/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
        ]);

        Classroom::create([
            'name'        => $data['name'],
            'lecturer_id' => $request->user()->id,
        ]);

        return redirect()->route('lecturer.classrooms.index')->with('success', 'Classroom created.');
    }

    public function show(Classroom $classroom): Response
    {
        abort_if($classroom->lecturer_id !== auth()->id(), 403);

        $classroom->load('subjects');

        $students = $classroom->students()->get();
        $allSubjects = Subject::orderBy('name')->get();
        $availableStudents = User::role('student')
            ->whereNotIn('id', $students->pluck('id'))
            ->orderBy('name')
            ->get();

        return Inertia::render('lecturer/classrooms/show', [
            'classroom'         => $classroom,
            'students'          => $students,
            'availableStudents' => $availableStudents,
            'allSubjects'       => $allSubjects,
        ]);
    }

    public function edit(Classroom $classroom): Response
    {
        abort_if($classroom->lecturer_id !== auth()->id(), 403);

        return Inertia::render('lecturer/classrooms/edit', [
            'classroom' => $classroom,
        ]);
    }

    public function update(Request $request, Classroom $classroom): RedirectResponse
    {
        abort_if($classroom->lecturer_id !== auth()->id(), 403);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
        ]);

        $classroom->update($data);

        return redirect()->route('lecturer.classrooms.show', $classroom)->with('success', 'Classroom updated.');
    }

    public function destroy(Classroom $classroom): RedirectResponse
    {
        abort_if($classroom->lecturer_id !== auth()->id(), 403);

        $classroom->delete();

        return redirect()->route('lecturer.classrooms.index')->with('success', 'Classroom deleted.');
    }

    public function addStudent(Request $request, Classroom $classroom): RedirectResponse
    {
        abort_if($classroom->lecturer_id !== auth()->id(), 403);

        $data = $request->validate([
            'student_id' => ['required', 'exists:users,id'],
        ]);

        $student = User::findOrFail($data['student_id']);
        abort_if(! $student->hasRole('student'), 422, 'User is not a student.');

        $classroom->students()->syncWithoutDetaching([$data['student_id']]);

        return redirect()->back()->with('success', 'Student added.');
    }

    public function removeStudent(Classroom $classroom, User $student): RedirectResponse
    {
        abort_if($classroom->lecturer_id !== auth()->id(), 403);

        $classroom->students()->detach($student->id);

        return redirect()->back()->with('success', 'Student removed.');
    }

    public function syncSubjects(Request $request, Classroom $classroom): RedirectResponse
    {
        abort_if($classroom->lecturer_id !== auth()->id(), 403);

        $data = $request->validate([
            'subject_ids'   => ['array'],
            'subject_ids.*' => ['exists:subjects,id'],
        ]);

        $classroom->subjects()->sync($data['subject_ids'] ?? []);

        return redirect()->back()->with('success', 'Subjects updated.');
    }
}
