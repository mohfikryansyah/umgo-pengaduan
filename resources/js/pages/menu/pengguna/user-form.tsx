import { Link, useForm } from '@inertiajs/react';
import { CheckCircle2, Eye, EyeOff, Loader2, XCircle } from 'lucide-react';
import { type FormEvent, type ReactNode, useRef, useState } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { type UsernameStatus, useUsernameAvailability } from '@/hooks/use-username-availability';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface UserFormUser {
    id: number;
    name: string;
    username: string;
    email: string;
    avatar_url: string | null;
    role: string;
}

export type UserRole = 'rektor' | 'warek_1' | 'warek_2' | 'warek_3';

interface UserFormProps {
    user?: UserFormUser;
    cancelHref: string;
    roles: {
        value: UserRole;
        label: string;
    }[];
}

interface UserFormData {
    [key: string]: string;
    name: string;
    username: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: string;
}

const USERNAME_FEEDBACK: Record<UsernameStatus, { text: string; className: string } | null> = {
    idle: null,
    invalid: {
        text: 'Minimal 3 karakter: huruf kecil, angka, titik, atau underscore.',
        className: 'text-muted-foreground',
    },
    checking: { text: 'Memeriksa ketersediaan…', className: 'text-muted-foreground' },
    available: { text: 'Username tersedia.', className: 'text-emerald-600 dark:text-emerald-400' },
    taken: { text: 'Username sudah digunakan.', className: 'text-destructive' },
    error: {
        text: 'Gagal memeriksa username. Validasi akhir dilakukan saat disimpan.',
        className: 'text-amber-600 dark:text-amber-400',
    },
};

function getInitials(name: string): string {
    return (
        name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join('') || 'U'
    );
}

function FormSection({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    return (
        <section className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-1">
                <h2 className="text-base font-semibold">{title}</h2>
                <p className="text-muted-foreground text-sm">{description}</p>
            </div>
            <div className="bg-card space-y-5 rounded-xl border p-6 shadow-xs lg:col-span-2">{children}</div>
        </section>
    );
}

export default function UserForm({ user, cancelHref, roles }: UserFormProps) {
    const isEdit = Boolean(user);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset, transform } = useForm<UserFormData>({
        name: user?.name ?? '',
        username: user?.username ?? '',
        email: user?.email ?? '',
        password: '',
        password_confirmation: '',
        role: user?.role ?? '',
    });

    // Upload file via PUT tidak didukung PHP, gunakan method spoofing
    transform((formData) => (isEdit ? { ...formData, _method: 'put' } : formData));

    const usernameStatus = useUsernameAvailability(data.username, { ignoreUserId: user?.id });
    const feedback = USERNAME_FEEDBACK[usernameStatus];

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const action = user ? route('admin.users.store', user.id) : route('admin.users.store');

        post(action, {
            forceFormData: true,
            preserveScroll: true,
            onError: () => reset('password', 'password_confirmation'),
        });
    }

    const submitDisabled = processing || usernameStatus === 'taken' || usernameStatus === 'checking';

    return (
        <form onSubmit={submit} className="space-y-10">
            <FormSection title="Profil" description="Identitas dasar yang ditampilkan di seluruh aplikasi.">
                <div className="grid gap-2">
                    <Label htmlFor="name">Nama lengkap</Label>
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        autoComplete="name"
                        placeholder="Nama lengkap"
                        required
                    />
                    <InputError message={errors.name} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="username">Username</Label>
                    <div className="relative">
                        <span className="text-muted-foreground pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm">@</span>
                        <Input
                            id="username"
                            value={data.username}
                            onChange={(e) => setData('username', e.target.value.toLowerCase().replace(/\s/g, ''))}
                            className="px-8"
                            autoComplete="off"
                            placeholder="username"
                            aria-invalid={usernameStatus === 'taken' || Boolean(errors.username)}
                            aria-describedby="username-feedback"
                            required
                        />
                        <span className="absolute inset-y-0 right-3 flex items-center">
                            {usernameStatus === 'checking' && <Loader2 className="text-muted-foreground size-4 animate-spin" />}
                            {usernameStatus === 'available' && <CheckCircle2 className="size-4 text-emerald-600" />}
                            {usernameStatus === 'taken' && <XCircle className="text-destructive size-4" />}
                        </span>
                    </div>
                    <div id="username-feedback" aria-live="polite">
                        {errors.username ? (
                            <InputError message={errors.username} />
                        ) : (
                            feedback && <p className={cn('text-sm', feedback.className)}>{feedback.text}</p>
                        )}
                    </div>
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        autoComplete="email"
                        placeholder="nama@contoh.com"
                        required
                    />
                    <InputError message={errors.email} />
                </div>
            </FormSection>

            <FormSection title="Hak Akses" description="Tentukan jabatan dan hak akses pengguna.">
                <div className="grid gap-2">
                    <Label htmlFor="role">Jabatan / Role</Label>

                    <Select value={data.role} onValueChange={(value) => setData('role', value)}>
                        <SelectTrigger id="role" className="w-full">
                            <SelectValue placeholder="Pilih jabatan" />
                        </SelectTrigger>

                        <SelectContent>
                            {roles.map((role) => (
                                <SelectItem key={role.value} value={role.value}>
                                    {role.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <InputError message={errors.role} />
                </div>
            </FormSection>

            <FormSection
                title="Keamanan"
                description={isEdit ? 'Kosongkan jika tidak ingin mengubah password.' : 'Gunakan password yang kuat dan unik.'}
            >
                <div className="grid gap-2">
                    <Label htmlFor="password">{isEdit ? 'Password baru' : 'Password'}</Label>
                    <div className="relative">
                        <Input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="pr-10"
                            autoComplete="new-password"
                            placeholder="••••••••"
                            required={!isEdit}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground absolute inset-y-0 right-0 size-9"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                        >
                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </Button>
                    </div>
                    <InputError message={errors.password} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="password_confirmation">Konfirmasi password</Label>
                    <Input
                        id="password_confirmation"
                        type={showPassword ? 'text' : 'password'}
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        required={!isEdit}
                    />
                    <InputError message={errors.password_confirmation} />
                </div>
            </FormSection>

            <div className="flex items-center justify-end gap-3 border-t pt-6">
                <Button variant="outline" asChild>
                    <Link href={cancelHref}>Batal</Link>
                </Button>
                <Button type="submit" disabled={submitDisabled}>
                    {processing && <Loader2 className="size-4 animate-spin" />}
                    {isEdit ? 'Simpan perubahan' : 'Tambah pengguna'}
                </Button>
            </div>
        </form>
    );
}
