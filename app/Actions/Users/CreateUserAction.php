<?php

namespace App\Actions\Users;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Role;
use Throwable;

final class CreateUserAction
{
    /** @param array<string, mixed> $data */
    public function execute(array $data, ?UploadedFile $avatar = null): User
    {
        $role = UserRole::tryFrom($data['role'] ?? '');

        if (! $role) {
            throw ValidationException::withMessages([
                'role' => 'Role yang dipilih tidak valid.',
            ]);
        }

        // Role bukan kolom tabel users.
        unset($data['role']);

        $avatarPath = $avatar?->store('avatars', 'public');

        try {
            return DB::transaction(function () use ($data, $role, $avatarPath) {
                $roleModel = Role::query()
                    ->where('name', $role->value)
                    ->where('guard_name', 'web')
                    ->lockForUpdate()
                    ->firstOrFail();

                // Pastikan role belum dimiliki pengguna lain.
                if (
                    DB::table('model_has_roles')
                        ->where('role_id', $roleModel->id)
                        ->where('model_type', User::class)
                        ->exists()
                ) {
                    throw ValidationException::withMessages([
                        'role' => "Role {$role->label()} sudah digunakan oleh pengguna lain.",
                    ]);
                }

                $user = User::create([
                    ...$data,
                    'avatar' => $avatarPath,
                ]);

                $user->assignRole($roleModel);

                return $user;
            });
        } catch (Throwable $e) {
            // Hindari file yatim jika transaksi gagal.
            if ($avatarPath) {
                Storage::disk('public')->delete($avatarPath);
            }

            throw $e;
        }
    }
    
}
