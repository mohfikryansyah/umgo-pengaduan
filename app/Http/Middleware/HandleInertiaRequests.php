<?php

namespace App\Http\Middleware;

use App\Http\Resources\AuthUserResource;
use App\Models\Pengaduan;
use App\Models\PengaduanKhusus;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');
        $user = $request->user();


        return [
            ...parent::share($request),
            'flash' => [
                'success' => fn() => $request->session()->get('success'),
                'error' => fn() => $request->session()->get('error'),
            ],
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $user ? new AuthUserResource($user) : null,
            ],
            'ziggy' => fn(): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'notifications' => fn() => $request->user()
                ? $this->getPengaduanNotifications($request)
                : null,
        ];
    }

    private function getPengaduanNotifications(Request $request): array
    {
        if (!$request->user()?->hasRole(['admin', 'rektor'])) return ['items' => [], 'count' => 0];

        $umum = Pengaduan::query()
            ->without(['berkas', 'status', 'latestStatus', 'tanggapans', 'user'])
            // ->whereNull('validasi_rektor')
            ->select('id', 'judul', 'bidang', 'created_at')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn($item) => [
                'id' => $item->id,
                'jenis' => 'umum',
                'judul' => $item->judul,
                'label' => $item->bidang,
                'created_at' => $item->created_at,
                'url' => route('pengaduan.show', $item->id),
            ]);

        $khusus = PengaduanKhusus::query()
            ->without(['berkas', 'status', 'latestStatus', 'user'])
            // ->whereNull('validasi_rektor')
            ->select('id', 'judul', 'anonim', 'created_at')
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn($item) => [
                'id' => $item->id,
                'jenis' => 'khusus',
                'judul' => $item->anonim ? 'Pengaduan Anonim' : $item->judul,
                'label' => 'Khusus',
                'created_at' => $item->created_at,
                'url' => route('pengaduan-khusus.show', $item->id),
            ]);

        $items = $umum->concat($khusus)
            ->sortByDesc('created_at')
            ->take(5)
            ->values();

        return [
            'items' => $items,
            'count' => Pengaduan::whereNull('validasi_rektor')->count()
                + PengaduanKhusus::whereNull('validasi_rektor')->count(),
        ];
    }
}
