<?php

namespace App\Services;

use App\Exceptions\DuplicateSignupException;
use App\Models\Event;
use App\Models\Signup;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SignupService
{
    /**
     * Sign a person up for an event, confirmed if there is a free place, otherwise waitlisted.
     *
     * The email is trimmed and lowercased before it is checked and stored. The event row
     * is locked for the whole transaction, so two sign-ups at the same moment cannot both
     * take the last place.
     *
     * @throws DuplicateSignupException When the email already has an active (not cancelled) sign-up for this event.
     */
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

    /**
     * Cancel a sign-up and, if it held a confirmed place, give that place to the first waitlisted person.
     *
     * Cancelling is idempotent: a sign-up that is already cancelled is returned unchanged
     * and nobody is promoted. The event row is locked for the whole transaction, so two
     * cancellations at the same moment cannot promote the same person twice.
     *
     * @return Signup The cancelled sign-up, reloaded from the database.
     */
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

    /**
     * Confirm the waitlisted person who signed up first (lowest id), if there is one.
     *
     * It must be called inside a db transaction, with $locked already locked for update.
     */
    private function promoteNext(Event $locked): void
    {
        $next = $locked->signups()->where('status', 'waitlisted')->orderBy('id')->first();
        if ($next) {
            $next->update(['status' => 'confirmed']);
        }
    }
}
