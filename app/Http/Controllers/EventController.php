<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEventRequest;
use App\Models\Event;
use Illuminate\Http\JsonResponse;

class EventController extends Controller
{
    public function index(): JsonResponse
    {

        $events = Event::withCount([
            'signups as confirmed_count' => fn ($q) => $q->where('status', 'confirmed'),
        ])->orderBy('starts_at')->get();

        return response()->json($events);
    }

    public function store(StoreEventRequest $request): JsonResponse
    {
        $event = Event::create($request->validated());

        return response()->json($event, 201);
    }

    public function show(Event $event): JsonResponse
    {
        $signups = $event->signups()
            ->whereIn('status', ['confirmed', 'waitlisted'])
            ->orderBy('id')
            ->get(['id', 'name', 'email', 'status']);

        return response()->json([
            'event' => $event,
            'confirmed' => $signups->where('status', 'confirmed')->values(),
            'waitlisted' => $signups->where('status', 'waitlisted')->values(),
        ]);
    }
}
