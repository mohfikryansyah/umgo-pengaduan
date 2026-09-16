import { DataTable } from '@/components/datatable/data-table';
import HeadingSmall from '@/components/heading-small';
import { Button } from '@/components/ui/button';
import { hasRole } from '@/helpers';
import AppLayout from '@/layouts/app-layout';
import { MasterDataMahasiswa, SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { columns } from './columns';
import { ImportMasterDataMahasiswaDialog } from './import-dialog';

export default function ({ masterDataMahasiswa }: { masterDataMahasiswa: MasterDataMahasiswa[] }) {
    const { auth } = usePage<SharedData>().props;
    return (
        <AppLayout>
            <Head title="Master Data Mahasiswa" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <HeadingSmall title="Data Master Mahasiswa" />
                <DataTable columns={columns} data={masterDataMahasiswa}>
                    {hasRole(auth.user, ['admin']) && (
                        <Link href={route('master-data-mahasiswa.create')}>
                            <Button className="h-8 bg-emerald-600 transition-colors duration-300 hover:bg-emerald-700">Tambah Master Data</Button>
                        </Link>
                    )}
                    {/* Import data mahasiswa */}
                    <ImportMasterDataMahasiswaDialog />
                </DataTable>
            </div>
        </AppLayout>
    );
}
