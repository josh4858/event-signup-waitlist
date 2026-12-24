<?php

use App\Exceptions\DuplicateSignupException;
use App\Models\Event;
use App\Services\SignupService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->service = new SignupService;
});

describe('signing up', function () {

    test('first signup confirmed', function () {
        $event = Event::factory()->create(['capacity' => 1]);

        $anne = $this->service->signup($event, 'Anne', 'Anne@mail.com');
        $bob = $this->service->signup($event, 'Bob', 'Bob@mail.com');

        expect($anne->status)->toBe('confirmed');
        expect($bob->status)->toBe('waitlisted');

    });

    test('duplicate email on same event gets rejected', function () {
        $event = Event::factory()->create(['capacity' => 3]);

        $this->service->signup($event, 'Jeff', 'Jeff@mail.com');

        expect(fn () => $this->service->signup($event, 'Jeff', 'Jeff@mail.com'))->toThrow(DuplicateSignupException::class);
    });

    test('duplicate email with different case on same event gets rejected', function () {
        $event = Event::factory()->create(['capacity' => 3]);

        $this->service->signup($event, 'Jeff', 'Jeff@mail.com');

        expect(fn () => $this->service->signup($event, 'Jeff', ' jeff@MAIL.com '))->toThrow(DuplicateSignupException::class);
    });

    test('signing up after cancelling works', function () {
        $event = Event::factory()->create(['capacity' => 1]);

        $first = $this->service->signup($event, 'Bill', 'Bill@mail.com');

        $this->service->cancel($first);

        $second = $this->service->signup($event, 'Bill', 'Bill@mail.com');

        expect($event->signups()->count())->toBe(2);
        expect($second->id)->toBeGreaterThan($first->id);
        expect($second->status)->toBe('confirmed');
        expect($first->fresh()->status)->toBe('cancelled');

    });

    test('same email two events both confirmed', function () {
        $firstEvent = Event::factory()->create(['capacity' => 1]);
        $secondEvent = Event::factory()->create(['capacity' => 1]);

        $firstSignup = $this->service->signup($firstEvent, 'Ben', 'Ben@mail.com');
        $secondSignup = $this->service->signup($secondEvent, 'Ben', 'Ben@mail.com');

        expect($firstEvent->signups()->count())->toBe(1);
        expect($secondEvent->signups()->count())->toBe(1);
        expect($firstSignup->status)->toBe('confirmed');
        expect($secondSignup->status)->toBe('confirmed');
    });

});

describe('cancelling', function () {

    test('cancelling first signup promotes second to confirmed', function () {

        $event = Event::factory()->create(['capacity' => 1]);

        $anne = $this->service->signup($event, 'Anne', 'Anne@mail.com');
        $gary = $this->service->signup($event, 'Gary', 'Gary@mail.com');
        $katy = $this->service->signup($event, 'Katy', 'Katy@mail.com');

        $this->service->cancel($anne);

        expect($gary->fresh()->status)->toBe('confirmed');
        expect($anne->fresh()->status)->toBe('cancelled');
        expect($katy->fresh()->status)->toBe('waitlisted');

    });

    test('cancel waitlisted signup promotes nobody', function () {

        $event = Event::factory()->create(['capacity' => 1]);

        $jillSignup = $this->service->signup($event, 'Jill', 'jill@mail.com');
        $tobySignup = $this->service->signup($event, 'Toby', 'toby@mail.com');
        $caraSignup = $this->service->signup($event, 'Cara', 'cara@mail.com');

        $this->service->cancel($tobySignup);

        expect($tobySignup->fresh()->status)->toBe('cancelled');
        expect($caraSignup->fresh()->status)->toBe('waitlisted');
        expect($jillSignup->fresh()->status)->toBe('confirmed');

    });

});
