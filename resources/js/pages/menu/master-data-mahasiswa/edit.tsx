// resources/js/pages/master-data-mahasiswa/edit.tsx
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import FormMahasiswa, { MasterDataMahasiswa } from './form';

export default function Edit({ mahasiswa }: { mahasiswa: MasterDataMahasiswa }) {
    return (
        <AppLayout>
            <Head title="Edit Data Mahasiswa" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <FormMahasiswa mahasiswa={mahasiswa} onCancel={() => router.get(route('master-data-mahasiswa.index'))} />
            </div>
        </AppLayout>
    );
}