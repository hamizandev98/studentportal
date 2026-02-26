<?php

use App\Http\Controllers\Student\AttemptController;
use App\Http\Controllers\Student\ExamController;
use App\Http\Controllers\Student\ResultController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:student'])
    ->prefix('student')
    ->name('student.')
    ->group(function () {
        // Exam listing & detail
        Route::get('exams', [ExamController::class, 'index'])->name('exams.index');
        Route::get('exams/{exam}', [ExamController::class, 'show'])->name('exams.show');

        // Attempt lifecycle
        Route::post('exams/{exam}/attempt', [AttemptController::class, 'start'])->name('exams.attempt.start');
        Route::get('exams/{exam}/attempt', [AttemptController::class, 'show'])->name('exams.attempt.show');
        Route::patch('exams/{exam}/attempt/answer', [AttemptController::class, 'saveAnswer'])->name('exams.attempt.answer');
        Route::post('exams/{exam}/attempt/submit', [AttemptController::class, 'submit'])->name('exams.attempt.submit');

        // Result history
        Route::get('results', [ResultController::class, 'index'])->name('results.index');
        Route::get('results/{attempt}', [ResultController::class, 'show'])->name('results.show');
    });
