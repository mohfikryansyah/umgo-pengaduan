<?php

namespace App\Actions\MasterDataMahasiswa;

use App\Imports\MasterDataMahasiswaImport;
use Illuminate\Http\UploadedFile;
use Maatwebsite\Excel\Facades\Excel;

class ImportMasterDataMahasiswaAction
{
    public function handle(UploadedFile $file): array
    {
        $import = new MasterDataMahasiswaImport();

        Excel::import($import, $file);

        return [
            'imported' => $import->getImportedCount(),
            'failures' => $import->failures()->map(fn ($failure) => [
                'row'     => $failure->row(),
                'field'   => $failure->attribute(),
                'errors'  => $failure->errors(),
                'values'  => $failure->values(),
            ])->toArray(),
        ];
    }
}