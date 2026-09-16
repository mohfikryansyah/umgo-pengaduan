import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Required } from '@/components/ui/required';
import { useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import toast from 'react-hot-toast';

export type MasterDataMahasiswa = {
    id: number;
    nim: string;
    nama_lengkap: string;
};

type FormMasterDataMahasiswa = {
    nim: string;
    nama_lengkap: string;
};

interface FormMahasiswaProps {
    mahasiswa?: MasterDataMahasiswa;
    onCancel?: () => void;
}

export default function FormMahasiswa({ mahasiswa, onCancel }: FormMahasiswaProps) {
    const isEdit = !!mahasiswa;

    const { data, setData, post, put, errors, processing, reset } = useForm<FormMasterDataMahasiswa>({
        nim: mahasiswa?.nim ?? '',
        nama_lengkap: mahasiswa?.nama_lengkap ?? '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        if (isEdit) {
            put(route('master-data-mahasiswa.update', mahasiswa.id), {
                onSuccess: () => {
                    toast.success('Berhasil memperbarui data mahasiswa');
                },
                onError: () => {
                    toast.error('Gagal memperbarui data mahasiswa!');
                },
            });
            return;
        }

        post(route('master-data-mahasiswa.store'), {
            onSuccess: () => {
                toast.success('Berhasil menambahkan data mahasiswa');
                reset();
            },
            onError: () => {
                toast.error('Gagal menambahkan data mahasiswa!');
            },
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{isEdit ? 'Edit Data Mahasiswa' : 'Tambah Data Mahasiswa'}</CardTitle>
                <CardDescription>
                    {isEdit ? 'Perbarui informasi mahasiswa di bawah ini.' : 'Lengkapi form dibawah ini untuk menambahkan data mahasiswa baru.'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-6">
                    <div className="grid gap-2">
                        <Label htmlFor="nim">
                            NIM
                            <Required />
                        </Label>
                        <Input
                            id="nim"
                            autoFocus
                            value={data.nim}
                            onChange={(e) => setData('nim', e.target.value)}
                            placeholder="Contoh: 231011400001"
                        />
                        <InputError message={errors.nim} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="nama_lengkap">
                            Nama Lengkap
                            <Required />
                        </Label>
                        <Input
                            id="nama_lengkap"
                            value={data.nama_lengkap}
                            onChange={(e) => setData('nama_lengkap', e.target.value)}
                            placeholder="Contoh: Budi Santoso"
                        />
                        <InputError message={errors.nama_lengkap} />
                    </div>

                    <div className="flex justify-end gap-2">
                        {onCancel && (
                            <Button type="button" variant="outline" onClick={onCancel} disabled={processing}>
                                Batal
                            </Button>
                        )}
                        <Button disabled={processing}>{isEdit ? 'Simpan Perubahan' : 'Simpan'}</Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}