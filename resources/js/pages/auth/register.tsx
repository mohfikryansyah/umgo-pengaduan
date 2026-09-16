import { Head, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, LoaderCircle, XCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Required } from '@/components/ui/required';
import AuthLayout from '@/layouts/auth-layout';
import { SharedData } from '@/types';

type RegisterForm = {
    nim: string;
    name: string;
    username: string;
    avatar: File | undefined;
    kartu_tanda_mahasiswa: File | undefined;
    email: string;
    password: string;
    password_confirmation: string;
};

type NimCheckResponse = { status: 'found'; name: string } | { status: 'not_found' | 'already_registered'; message: string };

type NimStatus = 'idle' | 'checking' | 'verified' | 'not_found' | 'already_registered' | 'error';

function getCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
}

async function checkNim(nim: string): Promise<NimCheckResponse> {
    const response = await fetch(route('register.check-nim'), {
        method: 'POST',
        credentials: 'same-origin', // pastikan cookie sesi & XSRF-TOKEN ikut terkirim
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-XSRF-TOKEN': getCookie('XSRF-TOKEN') ?? '',
        },
        body: JSON.stringify({ nim }),
    });

    const payload = await response.json();

    if (!response.ok) {
        throw new Error(payload.message ?? 'NIM tidak valid.');
    }

    return payload;
}

export default function Register() {
    const [nimStatus, setNimStatus] = useState<NimStatus>('idle');
    const [nimMessage, setNimMessage] = useState<string | null>(null);
    const [checkingNim, setCheckingNim] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm<RegisterForm>({
        nim: '',
        name: '',
        username: '',
        avatar: undefined,
        kartu_tanda_mahasiswa: undefined,
        email: '',
        password: '',
        password_confirmation: '',
    });

    const isVerified = nimStatus === 'verified';

    const handleCheckNim = async () => {
        if (data.nim.trim().length === 0) {
            setNimStatus('error');
            setNimMessage('NIM wajib diisi.');
            return;
        }

        setCheckingNim(true);
        setNimStatus('checking');
        setNimMessage(null);

        try {
            const result = await checkNim(data.nim);

            if (result.status === 'found') {
                setData('name', result.name);
                setNimStatus('verified');
            } else {
                setNimStatus(result.status);
                setNimMessage(result.message);
            }
        } catch (error) {
            setNimStatus('error');
            setNimMessage(error instanceof Error ? error.message : 'Terjadi kesalahan, coba lagi.');
        } finally {
            setCheckingNim(false);
        }
    };

    const handleChangeNim = () => {
        setNimStatus('idle');
        setNimMessage(null);
        setData('name', '');
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('register'), {
            forceFormData: true,
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthLayout title="Buat Akun" description="Masukan NIM Anda untuk memulai pendaftaran.">
            <Head title="Register" />
            <form className="flex flex-col gap-6" onSubmit={submit}>
                <div className="grid gap-6">
                    {/* Step 1: Cek NIM */}
                    <div className="grid gap-2">
                        <Label htmlFor="nim">
                            NIM
                            <Required />
                        </Label>
                        <div className="flex gap-2">
                            <Input
                                id="nim"
                                type="text"
                                required
                                autoFocus
                                tabIndex={1}
                                maxLength={11}
                                value={data.nim}
                                onChange={(e) => {
                                    setData('nim', e.target.value.replace(/[^A-Za-z0-9]/g, ''));
                                    if (nimStatus !== 'idle') handleChangeNim();
                                }}
                                disabled={isVerified}
                                placeholder="Nomor induk mahasiswa"
                            />
                            {isVerified ? (
                                <Button type="button" variant="outline" onClick={handleChangeNim}>
                                    Ganti
                                </Button>
                            ) : (
                                <Button type="button" onClick={handleCheckNim} disabled={checkingNim || data.nim.trim().length === 0}>
                                    {checkingNim && <LoaderCircle className="h-4 w-4 animate-spin" />}
                                    Cek NIM
                                </Button>
                            )}
                        </div>
                        <InputError message={errors.nim} />

                        {isVerified && (
                            <Alert className="border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                                <CheckCircle2 className="h-4 w-4" />
                                <AlertDescription>
                                    NIM terverifikasi atas nama <strong>{data.name}</strong>
                                </AlertDescription>
                            </Alert>
                        )}

                        {(nimStatus === 'not_found' || nimStatus === 'already_registered' || nimStatus === 'error') && (
                            <Alert variant="destructive">
                                <XCircle className="h-4 w-4" />
                                <AlertDescription>
                                    {nimMessage}
                                    {nimStatus === 'already_registered' && (
                                        <>
                                            {' '}
                                            <TextLink href={route('login')}>Masuk di sini</TextLink>.
                                        </>
                                    )}
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>

                    {/* Step 2: muncul setelah NIM terverifikasi */}
                    {isVerified && (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nama Lengkap</Label>
                                <Input id="name" value={data.name} disabled readOnly />
                                <p className="text-muted-foreground text-xs">Diambil otomatis dari data mahasiswa.</p>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="username">
                                    Username
                                    <Required />
                                </Label>
                                <Input
                                    id="username"
                                    type="text"
                                    required
                                    tabIndex={2}
                                    value={data.username}
                                    onChange={(e) => setData('username', e.target.value)}
                                    disabled={processing}
                                    placeholder="Username"
                                />
                                <InputError message={errors.username} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    tabIndex={3}
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    disabled={processing}
                                    placeholder="email@example.com"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    required
                                    tabIndex={4}
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    disabled={processing}
                                    placeholder="Password"
                                />
                                <InputError message={errors.password} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">Konfirmasi password</Label>
                                <Input
                                    id="password_confirmation"
                                    type="password"
                                    required
                                    tabIndex={5}
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    disabled={processing}
                                    placeholder="Konfirmasi password"
                                />
                                <InputError message={errors.password_confirmation} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="avatar">Foto Profil</Label>
                                <Input
                                    id="avatar"
                                    type="file"
                                    accept="image/*"
                                    tabIndex={6}
                                    onChange={(e) => setData('avatar', e.target.files?.[0])}
                                    disabled={processing}
                                />
                                <InputError message={errors.avatar} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="kartu_tanda_mahasiswa">Foto Kartu Tanda Mahasiswa</Label>
                                <Input
                                    id="kartu_tanda_mahasiswa"
                                    type="file"
                                    accept="image/*"
                                    tabIndex={7}
                                    onChange={(e) => setData('kartu_tanda_mahasiswa', e.target.files?.[0])}
                                    disabled={processing}
                                />
                                <InputError message={errors.kartu_tanda_mahasiswa} />
                            </div>

                            <Button type="submit" className="mt-2 w-full" tabIndex={8} disabled={processing}>
                                {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                                Buat akun
                            </Button>
                        </>
                    )}
                </div>

                <div className="text-muted-foreground text-center text-sm">
                    Sudah punya akun?{' '}
                    <TextLink href={route('login')} tabIndex={9}>
                        Masuk
                    </TextLink>
                </div>
            </form>
        </AuthLayout>
    );
}
