<?php

use App\Http\Controllers\Lecturer\ClassroomController;
use App\Http\Controllers\Lecturer\ExamController;
use App\Http\Controllers\Lecturer\GradeController;
use App\Http\Controllers\Lecturer\QuestionController;
use App\Http\Controllers\Lecturer\QuestionOptionController;
use App\Http\Controllers\Lecturer\ResultController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:lecturer'])
    ->prefix('lecturer')
    ->name('lecturer.')
    ->group(function () {
        // Classrooms
        Route::resource('classrooms', ClassroomController::class);
        Route::post('classrooms/{classroom}/students', [ClassroomController::class, 'addStudent'])
            ->name('classrooms.students.add');
        Route::delete('classrooms/{classroom}/students/{student}', [ClassroomController::class, 'removeStudent'])
            ->name('classrooms.students.remove');
        Route::post('classrooms/{classroom}/subjects', [ClassroomController::class, 'syncSubjects'])
            ->name('classrooms.subjects.sync');

        // Exams
        Route::resource('exams', ExamController::class);
        Route::post('exams/{exam}/publish', [ExamController::class, 'publish'])->name('exams.publish');
        Route::post('exams/{exam}/unpublish', [ExamController::class, 'unpublish'])->name('exams.unpublish');

        // Questions (nested under exam)
        Route::resource('exams.questions', QuestionController::class)->except(['show']);

        // Options (nested under exam + question)
        Route::resource('exams.questions.options', QuestionOptionController::class)->except(['index', 'show']);

        // Results & grading
        Route::get('exams/{exam}/results', [ResultController::class, 'show'])->name('exams.results');
        Route::get('exams/{exam}/attempts/{attempt}', [ResultController::class, 'attempt'])->name('exams.attempts.show');
        Route::patch('attempts/{attempt}/answers/{answer}/grade', [GradeController::class, 'update'])
            ->name('attempts.answers.grade');
    });
