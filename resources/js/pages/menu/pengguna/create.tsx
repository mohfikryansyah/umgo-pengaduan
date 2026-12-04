import { Head } from '@inertiajs/react';

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import UserForm, { UserRole } from './user-form';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Pengguna', href: '/users' },
    { title: 'Tambah Pengguna', href: '/users/create' },
];

export default function CreateUser({ roles }: { roles: { value: UserRole; label: string }[] }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Pengguna" />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="max-w-5xl space-y-6">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Tambah pengguna</h1>
                        <p className="text-sm text-muted-foreground">Buat akun baru dan atur kredensial login-nya.</p>
                    </div>

                    <div className="max-w-xl rounded-xl border bg-card p-6">
                        <UserForm cancelHref={route('daftar.user')} roles={roles}/>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}