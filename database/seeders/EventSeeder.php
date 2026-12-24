<?php

namespace Database\Seeders;

use App\Models\Event;
use App\Models\Signup;
use Illuminate\Database\Seeder;

class EventSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 3 events with different signup setups

        // Nobody signed up
        Event::factory()->create(['name' => 'Empty event', 'capacity' => 5]);

        // Nearly full with 4 confirmed signups
        Event::factory()->has(Signup::factory()->count(4))->create(['name' => 'Nearly full meetup', 'capacity' => 5]);

        // Full with two waitlisted
        $fullEventWithTwoWaitlisted = Event::factory()->has(Signup::factory()->count(3))->create(['name' => 'Full with 2 waitlisted', 'capacity' => 3]);

        Signup::factory()->count(2)->for($fullEventWithTwoWaitlisted)->create(['status' => 'waitlisted']);

    }
}
