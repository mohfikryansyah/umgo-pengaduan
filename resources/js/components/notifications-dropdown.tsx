// resources/js/components/notification-dropdown.tsx
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { type PengaduanNotifications, type SharedData } from '@/types';
import { Link, usePage, usePoll } from '@inertiajs/react';
import { Bell, FileWarning, MessageSquareWarning } from 'lucide-react';

function formatWaktu(dateString: string) {
    const diffMs = Date.now() - new Date(dateString).getTime();
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return 'Baru saja';
    if (diffMin < 60) return `${diffMin} menit lalu`;

    const diffJam = Math.floor(diffMin / 60);
    if (diffJam < 24) return `${diffJam} jam lalu`;

    const diffHari = Math.floor(diffJam / 24);
    return `${diffHari} hari lalu`;
}

export function NotificationDropdown() {
    const { notifications } = usePage<SharedData>().props;

    console.log(notifications);

    usePoll(20000, { only: ['notifications'] });

    if (!notifications) return null;

    const { items, count } = notifications as PengaduanNotifications;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" aria-label="Notifikasi pengaduan">
                    <Bell className="size-5" />
                    {count > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
                            {count > 9 ? '9+' : count}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                    <span>Pengaduan Masuk</span>
                    {count > 0 && (
                        <Badge variant="secondary" className="font-normal">
                            {count} belum divalidasi
                        </Badge>
                    )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {items.length === 0 ? (
                    <div className="text-muted-foreground px-2 py-6 text-center text-sm">Tidak ada pengaduan baru</div>
                ) : (
                    <div className="max-h-80 overflow-y-auto">
                        {items.map((item) => (
                            <DropdownMenuItem key={`${item.jenis}-${item.id}`} asChild className="cursor-pointer">
                                <Link href={item.url} className="flex items-start gap-2 py-2">
                                    {item.jenis === 'khusus' ? (
                                        <MessageSquareWarning className="mt-0.5 size-4 shrink-0 text-red-500" />
                                    ) : (
                                        <FileWarning className="mt-0.5 size-4 shrink-0 text-amber-500" />
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">{item.judul}</p>
                                        <div className="text-muted-foreground mt-0.5 flex items-center gap-2 text-xs">
                                            <span
                                                className={cn(
                                                    'rounded px-1.5 py-0.5',
                                                    item.jenis === 'khusus' ? 'bg-red-500/10 text-red-600' : 'bg-amber-500/10 text-amber-600',
                                                )}
                                            >
                                                {item.label}
                                            </span>
                                            <span>{formatWaktu(item.created_at)}</span>
                                        </div>
                                    </div>
                                </Link>
                            </DropdownMenuItem>
                        ))}
                    </div>
                )}

                {items.length > 0 && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild className="cursor-pointer justify-center text-sm font-medium">
                            <Link href={route('pengaduan.index')}>Lihat semua pengaduan</Link>
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}