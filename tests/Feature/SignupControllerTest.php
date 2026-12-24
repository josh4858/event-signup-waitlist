<?php

use App\Models\Event;
use App\Models\Signup;

describe('cancelling a signup', function () {

    test('cancelling a confirmed place promotes the first waitlisted person', function () {
        $event = Event::factory()->create(['capacity' => 1]);
        $anne = Signup::factory()->for($event)->create();
        $gary = Signup::factory()->for($event)->waitlisted()->create();
        $katy = Signup::factory()->for($event)->waitlisted()->create();

        $response = $this->postJson("/api/signups/{$anne->id}/cancel");

        $response->assertOk()->assertJsonPath('status', 'cancelled');
        expect($anne->fresh()->status)->toBe('cancelled');
        expect($gary->fresh()->status)->toBe('confirmed');
        expect($katy->fresh()->status)->toBe('waitlisted');
    });

    test('cancelling a waitlisted person promotes nobody', function () {
        $event = Event::factory()->create(['capacity' => 1]);
        $anne = Signup::factory()->for($event)->create();
        $gary = Signup::factory()->for($event)->waitlisted()->create();
        $katy = Signup::factory()->for($event)->waitlisted()->create();

        $response = $this->postJson("/api/signups/{$gary->id}/cancel");

        $response->assertOk()->assertJsonPath('status', 'cancelled');
        expect($anne->fresh()->status)->toBe('confirmed');
        expect($gary->fresh()->status)->toBe('cancelled');
        expect($katy->fresh()->status)->toBe('waitlisted');
    });

    test('cancelling the same confirmed signup twice promotes only one person', function () {
        $event = Event::factory()->create(['capacity' => 1]);
        $anne = Signup::factory()->for($event)->create();
        $gary = Signup::factory()->for($event)->waitlisted()->create();
        $katy = Signup::factory()->for($event)->waitlisted()->create();
        $this->postJson("/api/signups/{$anne->id}/cancel")->assertOk();

        $response = $this->postJson("/api/signups/{$anne->id}/cancel");

        $response->assertOk()->assertJsonPath('status', 'cancelled');
        expect($gary->fresh()->status)->toBe('confirmed');
        expect($katy->fresh()->status)->toBe('waitlisted');
    });

});
