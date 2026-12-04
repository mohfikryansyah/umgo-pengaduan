<?php

namespace App\Http\Requests;

use App\Http\Requests\Admin\RegisterUserRequest;
use Illuminate\Validation\Rules\Password;

class UpdateRegisterUserRequest extends RegisterUserRequest
{
    protected function ignoredUserId(): ?int
    {
        return $this->route('user')->id;
    }

    protected function passwordRules(): array
    {
        return ['nullable', 'confirmed', Password::defaults()];
    }
}