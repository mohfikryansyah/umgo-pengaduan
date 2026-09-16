'use client';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { MasterDataMahasiswa } from '@/types';
import { Link, router } from '@inertiajs/react';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

function ActionCell({ mahasiswa }: { mahasiswa: MasterDataMahasiswa }) {
    const [open, setOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = () => {
        setIsDeleting(true);
        router.delete(route('master-data-mahasiswa.destroy', mahasiswa.id), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Berhasil menghapus data mahasiswa');
                setOpen(false);
            },
            onError: () => {
                toast.error('Gagal menghapus data mahasiswa!');
            },
            onFinish: () => setIsDeleting(false),
        });
    };

    return (
        <div className="flex items-center justify-end gap-1">
            <Link href={route('master-data-mahasiswa.edit', mahasiswa.id)}>
                <Button variant="ghost" size="icon" className="h-8 w-8" title="Edit">
                    <Pencil className="h-4 w-4" />
                </Button>
            </Link>

            <AlertDialog open={open} onOpenChange={setOpen}>
                <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive h-8 w-8" title="Hapus">
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Data Mahasiswa?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Data <span className="font-medium">{mahasiswa.nama}</span> ({mahasiswa.nim}) akan dihapus permanen. Tindakan ini tidak
                            dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="bg-destructive text-white hover:bg-destructive/90"
                        >
                            {isDeleting ? 'Menghapus...' : 'Hapus'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

export const columns: ColumnDef<MasterDataMahasiswa>[] = [
    {
        accessorKey: 'nama_lengkap',
        id: 'nama_lengkap',
        header: ({ column }) => (
            <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                Nama
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
    },
    {
        accessorKey: 'nim',
        id: 'NIM',
        header: ({ column }) => (
            <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                NIM
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        ),
    },
    {
        id: 'aksi',
        header: () => <div className="text-right">Aksi</div>,
        cell: ({ row }) => <ActionCell mahasiswa={row.original} />,
    },
];
