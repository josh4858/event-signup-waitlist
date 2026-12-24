<?php

namespace App\Http\Controllers;

use App\Exceptions\DuplicateSignupException;
use App\Http\Requests\StoreSignupRequest;
use App\Models\Event;
use App\Models\Signup;
use App\Services\SignupService;
use Illuminate\Http\JsonResponse;

class SignupController extends Controller
{
    public function __construct(private SignupService $service) {}

    public function store(StoreSignupRequest $request, Event $event): JsonResponse
    {

        $data = $request->validated();

        try {
            $signup = $this->service->signup($event, $data['name'], $data['email']);

        } catch (DuplicateSignupException) {
            return response()->json(['message' => 'This email is already signed up'], 409);
        }

        return response()->json($signup, 201);

    }

    public function cancel(Signup $signup): JsonResponse
    {

        $cancelled = $this->service->cancel($signup);

        return response()->json($cancelled);
    }
}
