import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import FormMahasiswa from './form';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Data Mahasiswa', href: route('master-data-mahasiswa.index') },
    { title: 'Tambah Data', href: route('master-data-mahasiswa.create') },
];

export default function Create() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tambah Data Mahasiswa" />

            <div className="mx-auto w-full max-w-2xl p-4">
                <FormMahasiswa onCancel={() => router.visit(route('master-data-mahasiswa.index'))} />
            </div>
        </AppLayout>
    );
}