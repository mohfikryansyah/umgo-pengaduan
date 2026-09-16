<?php

namespace App\Http\Requests\MasterDataMahasiswa;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMasterDataMahasiswaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nim' => [
                'required',
                'string',
                'max:255',
                Rule::unique('master_data_mahasiswas', 'nim')->ignore($this->route('master_data_mahasiswa')),
            ],
            'nama_lengkap' => ['required', 'string', 'max:255'],
        ];
    }
}