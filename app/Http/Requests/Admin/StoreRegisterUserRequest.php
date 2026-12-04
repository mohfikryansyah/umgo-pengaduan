<?php

namespace App\Http\Requests\Admin;

use Illuminate\Validation\Rules\Password;

class StoreRegisterUserRequest extends RegisterUserRequest
{
    protected function passwordRules(): array
    {
        return ['required', 'confirmed', Password::defaults()];
    }
}