<?php

namespace App\Actions\MasterDataMahasiswa;

use App\Models\MasterDataMahasiswa;

class StoreMasterDataMahasiswaAction
{
    public function handle(array $data): MasterDataMahasiswa
    {
        return MasterDataMahasiswa::create([
            'nim' => $data['nim'],
            'nama_lengkap' => $data['nama_lengkap'],
        ]);
    }
}