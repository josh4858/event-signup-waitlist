<?php

use App\Models\Event;
use Inertia\Testing\AssertableInertia as Assert;

test('event page renders the event page component with the event id', function () {
    $this->withoutVite();
    $event = Event::factory()->create();

    $response = $this->get("/events/{$event->id}");

    $response->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('events/signup')
            ->where('eventId', $event->id)
        );
});

test('event page returns 404 for an unknown event', function () {
    $response = $this->get('/events/999999');

    $response->assertNotFound();
});
