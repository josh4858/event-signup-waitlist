<?php

namespace App\Services;

use App\Exceptions\DuplicateSignupException;
use App\Models\Event;
use App\Models\Signup;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SignupService
{
    public function signup(Event $event, string $name, string $email): Signup
    {
        $email = Str::lower(trim($email));

        return DB::transaction(function () use ($event, $name, $email) {

            $locked = Event::query()->lockForUpdate()->findOrFail($event->id);

            if ($locked->signups()->where('email', $email)->whereNot('status', 'cancelled')->exists()) {
                throw new DuplicateSignupException;
            }

            $confirmedCount = $locked->signups()->where('status', 'confirmed')->count();

            $status = $confirmedCount < $locked->capacity ? 'confirmed' : 'waitlisted';

            return $locked->signups()->create(['name' => $name, 'email' => $email, 'status' => $status]);

        });

    }

    public function cancel(Signup $signup): Signup
    {

        return DB::transaction(function () use ($signup) {
            $locked = Event::query()->lockForUpdate()->findOrFail($signup->event_id);

            $signup = $locked->signups()->findOrFail($signup->id);

            $alreadyCancelled = $signup->status === 'cancelled';

            if ($alreadyCancelled) {
                return $signup;
            }

            $wasConfirmed = $signup->status === 'confirmed';

            $signup->update(['status' => 'cancelled']);

            // promote the next signup in the waitlist
            if ($wasConfirmed) {
                $this->promoteNext($locked);
            }

            return $signup->fresh();

        });
    }

    // It must be called inside a db transaction
    private function promoteNext(Event $locked): void
    {
        $next = $locked->signups()->where('status', 'waitlisted')->orderBy('id')->first();
        if ($next) {
            $next->update(['status' => 'confirmed']);
        }
    }
}
