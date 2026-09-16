<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\MasterDataMahasiswa;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the registration page.
     */
    public function create(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Cek apakah NIM terdaftar di master data mahasiswa dan belum punya akun.
     */
    public function checkNim(Request $request): JsonResponse
    {
        $request->validate([
            'nim' => ['required', 'string', 'max:20', 'regex:/^[A-Za-z0-9]+$/'],
        ], [
            'nim.regex' => 'NIM hanya boleh berisi huruf dan angka.',
        ]);

        $nim = $request->nim;

        if (User::where('nim', $nim)->exists()) {
            return response()->json([
                'status' => 'already_registered',
                'message' => 'NIM ini sudah memiliki akun. Silakan masuk ke akun Anda.',
            ]);
        }

        $mahasiswa = MasterDataMahasiswa::where('nim', $nim)->first();

        if (! $mahasiswa) {
            return response()->json([
                'status' => 'not_found',
                'message' => 'NIM tidak ditemukan pada data mahasiswa. Pastikan NIM sudah benar.',
            ]);
        }

        return response()->json([
            'status' => 'found',
            'name' => $mahasiswa->nama_lengkap,
        ]);
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'nim' => ['required', 'string', 'max:20', 'regex:/^[A-Za-z0-9]+$/', 'exists:master_data_mahasiswas,nim', 'unique:' . User::class],
            'username' => 'required|regex:/^\S+$/|max:16|unique:' . User::class,
            'avatar' => 'required|file|image|mimes:jpg,jpeg,png|max:1024',
            'kartu_tanda_mahasiswa' => 'required|file|image|mimes:jpg,jpeg,png|max:1024',
            'email' => 'required|string|lowercase|email|max:255|unique:' . User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ], [
            'username.regex' => 'Username tidak boleh mengandung spasi!',
            'nim.regex' => 'NIM hanya boleh berisi huruf dan angka.',
            'nim.exists' => 'NIM tidak terdaftar di data mahasiswa.',
        ]);

        // Ambil nama dari master data, bukan dari input client, biar tidak bisa dipalsukan
        $mahasiswa = MasterDataMahasiswa::where('nim', $request->nim)->firstOrFail();

        $avatarPath = $request->file('avatar')->store('avatars', 'public');
        $kartuTandaMahasiswaPath = $request->file('kartu_tanda_mahasiswa')->store('kartu_tanda_mahasiswa', 'public');

        $user = User::create([
            'name' => $mahasiswa->nama_lengkap,
            'nim' => $request->nim,
            'username' => $request->username,
            'avatar' => $avatarPath,
            'kartu_tanda_mahasiswa' => $kartuTandaMahasiswaPath,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ])->assignRole('mahasiswa');

        event(new Registered($user));

        // Auth::login($user);

        return to_route('login')->with('success', 'Akun berhasil dibuat. Silakan masuk menggunakan akun Anda.');
    }
}
