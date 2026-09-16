<?php

namespace App\Imports;

use App\Models\MasterDataMahasiswa;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Concerns\SkipsOnFailure;
use Maatwebsite\Excel\Concerns\SkipsFailures;
use Maatwebsite\Excel\Concerns\WithChunkReading;

class MasterDataMahasiswaImport implements ToModel, WithHeadingRow, WithValidation, SkipsOnFailure, WithChunkReading
{
    use SkipsFailures;

    protected int $imported = 0;

    public function model(array $row): ?MasterDataMahasiswa
    {
        $this->imported++;

        return new MasterDataMahasiswa([
            'nim'          => trim((string) $row['nim']),
            'nama_lengkap' => trim($row['nama_lengkap']),
        ]);
    }

    public function rules(): array
    {
        return [
            'nim'          => ['required', 'string', 'max:255', 'distinct', 'unique:master_data_mahasiswas,nim'],
            'nama_lengkap' => ['required', 'string', 'max:255'],
        ];
    }

    public function customValidationAttributes(): array
    {
        return ['nim' => 'NIM', 'nama_lengkap' => 'Nama Lengkap'];
    }

    public function chunkSize(): int
    {
        return 500;
    }

    public function getImportedCount(): int
    {
        return $this->imported;
    }
}