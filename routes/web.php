<?php

use App\Models\Event;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::inertia('/', 'events/index')->name('home');

Route::get('/events/{event}', function (Event $event) {
    return Inertia::render('events/signup', ['eventId' => $event->id]);
})->name('events.show');
