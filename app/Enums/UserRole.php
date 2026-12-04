<?php

namespace App\Enums;

enum UserRole: string
{
    case Rektor = 'rektor';
    case Warek1 = 'warek_1';
    case Warek2 = 'warek_2';
    case Warek3 = 'warek_3';

    public function label(): string
    {
        return match ($this) {
            self::Rektor => 'Rektor',
            self::Warek1 => 'Wakil Rektor I',
            self::Warek2 => 'Wakil Rektor II',
            self::Warek3 => 'Wakil Rektor III',
        };
    }

    /** @return array<int, array{value: string, label: string}> */
    public static function options(): array
    {
        return array_map(
            fn(self $role) => ['value' => $role->value, 'label' => $role->label()],
            self::cases(),
        );
    }

    public function isAssigned(): bool
    {
        return \Spatie\Permission\Models\Role::query()
            ->where('name', $this->value)
            ->where('guard_name', 'web')
            ->whereHas('users')
            ->exists();
    }
}
