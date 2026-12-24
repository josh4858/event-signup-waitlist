<?php

namespace Database\Factories;

use App\Models\Signup;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Signup>
 */
class SignupFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'status' => 'confirmed',
        ];
    }

    /**
     * Indicate that the signup is on the waitlist.
     */
    public function waitlisted(): static
    {
        return $this->state(['status' => 'waitlisted']);
    }

    /**
     * Indicate that the signup has been cancelled.
     */
    public function cancelled(): static
    {
        return $this->state(['status' => 'cancelled']);
    }
}
