<?php

namespace App\Http\Requests\MasterDataMahasiswa;

use Illuminate\Foundation\Http\FormRequest;

class ImportMasterDataMahasiswaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.mimes' => 'File harus berformat .xlsx, .xls, atau .csv.',
            'file.max'   => 'Ukuran file maksimal 5MB.',
        ];
    }
}