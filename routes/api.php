<?php

use App\Http\Controllers\EventController;
use App\Http\Controllers\SignupController;
use Illuminate\Support\Facades\Route;

Route::post('/events/{event}/signups', [SignupController::class, 'store']);

Route::post('/signups/{signup}/cancel', [SignupController::class, 'cancel']);

Route::get('/events', [EventController::class, 'index']);

Route::post('/events', [EventController::class, 'store']);

Route::get('/events/{event}', [EventController::class, 'show']);
