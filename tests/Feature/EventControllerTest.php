<?php

use App\Models\Event;
use App\Models\Signup;

describe('creating an event', function () {

    test('valid input creates the event and returns 201', function () {
        $this->travelTo('2026-12-24 12:00:00');

        $response = $this->postJson('/api/events', [
            'name' => 'Christmas Party',
            'starts_at' => '2026-12-25 18:00:00',
            'capacity' => 20,
        ]);

        $response->assertCreated()
            ->assertJsonPath('name', 'Christmas Party')
            ->assertJsonPath('capacity', 20);
        $this->assertDatabaseHas('events', [
            'name' => 'Christmas Party',
            'starts_at' => '2026-12-25 18:00:00',
            'capacity' => 20,
        ]);
    });

    test('invalid input returns 422 and creates nothing', function (array $payload, string $invalidField) {
        $this->travelTo('2026-12-24 12:00:00');

        $response = $this->postJson('/api/events', $payload);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors([$invalidField]);
        $this->assertDatabaseCount('events', 0);
    })->with([
        'missing name' => [['starts_at' => '2026-12-25 18:00:00', 'capacity' => 10], 'name'],
        'starts_at not a date' => [['name' => 'Party', 'starts_at' => 'tomorrow-ish', 'capacity' => 10], 'starts_at'],
        'starts_at in the past' => [['name' => 'Party', 'starts_at' => '2026-12-24 11:59:00', 'capacity' => 10], 'starts_at'],
        'capacity zero' => [['name' => 'Party', 'starts_at' => '2026-12-25 18:00:00', 'capacity' => 0], 'capacity'],
        'capacity not an integer' => [['name' => 'Party', 'starts_at' => '2026-12-25 18:00:00', 'capacity' => 2.5], 'capacity'],
        'capacity above 10000' => [['name' => 'Party', 'starts_at' => '2026-12-25 18:00:00', 'capacity' => 10001], 'capacity'],
    ]);

});

describe('showing an event', function () {

    test('returns confirmed and waitlisted signups ordered by id, without cancelled ones', function () {
        $event = Event::factory()->create(['capacity' => 2]);
        $anne = Signup::factory()->for($event)->create(['name' => 'Anne', 'email' => 'anne@mail.com']);
        $wendy = Signup::factory()->for($event)->waitlisted()->create(['name' => 'Wendy', 'email' => 'wendy@mail.com']);
        Signup::factory()->for($event)->cancelled()->create();
        $bob = Signup::factory()->for($event)->create(['name' => 'Bob', 'email' => 'bob@mail.com']);
        $will = Signup::factory()->for($event)->waitlisted()->create(['name' => 'Will', 'email' => 'will@mail.com']);

        $response = $this->getJson("/api/events/{$event->id}");

        $response->assertOk()
            ->assertJsonPath('event.id', $event->id)
            ->assertJsonPath('confirmed', [
                ['id' => $anne->id, 'name' => 'Anne', 'email' => 'anne@mail.com', 'status' => 'confirmed'],
                ['id' => $bob->id, 'name' => 'Bob', 'email' => 'bob@mail.com', 'status' => 'confirmed'],
            ])
            ->assertJsonPath('waitlisted', [
                ['id' => $wendy->id, 'name' => 'Wendy', 'email' => 'wendy@mail.com', 'status' => 'waitlisted'],
                ['id' => $will->id, 'name' => 'Will', 'email' => 'will@mail.com', 'status' => 'waitlisted'],
            ]);
    });

    test('returns starts_at as an ISO 8601 UTC timestamp', function () {
        $event = Event::factory()->create(['starts_at' => '2026-12-25 18:00:00']);

        $response = $this->getJson("/api/events/{$event->id}");

        $response->assertOk()
            ->assertJsonPath('event.starts_at', '2026-12-25T18:00:00.000000Z');
    });

    test('unknown event returns 404', function () {
        $response = $this->getJson('/api/events/999999');

        $response->assertNotFound();
    });

});
