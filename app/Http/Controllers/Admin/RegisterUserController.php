<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use App\Actions\Users\CreateUserAction;
use App\Enums\UserRole;
use App\Http\Requests\Admin\CheckUsernameRequest;
use App\Http\Requests\Admin\StoreRegisterUserRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Inertia\Response;

class RegisterUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('menu/pengguna/create', [
            'roles' => UserRole::options(),
        ]);
    }

    public function store(StoreRegisterUserRequest $request, CreateUserAction $action): RedirectResponse
    {
        $action->execute(
            $request->safe()->except('avatar'),
            $request->file('avatar'),
        );

        return to_route('users.index')->with('success', 'Pengguna berhasil ditambahkan.');
    }

    public function checkUsername(CheckUsernameRequest $request): JsonResponse
    {
        $taken = User::query()
            ->where('username', $request->validated('username'))
            ->when(
                $request->validated('ignore'),
                fn($query, $id) => $query->whereKeyNot($id),
            )
            ->exists();

        return response()->json(['available' => ! $taken]);
    }
}
