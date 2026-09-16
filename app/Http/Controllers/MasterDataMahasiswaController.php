<?php

namespace App\Http\Controllers;

use App\Actions\MasterDataMahasiswa\ImportMasterDataMahasiswaAction;
use App\Actions\MasterDataMahasiswa\StoreMasterDataMahasiswaAction;
use App\Http\Requests\MasterDataMahasiswa\ImportMasterDataMahasiswaRequest;
use App\Http\Requests\MasterDataMahasiswa\UpdateMasterDataMahasiswaRequest;
use App\Http\Requests\StoreMasterDataMahasiswaRequest;
use App\Models\MasterDataMahasiswa;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MasterDataMahasiswaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('menu/master-data-mahasiswa/index', [
            'masterDataMahasiswa' => MasterDataMahasiswa::all()
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('menu/master-data-mahasiswa/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreMasterDataMahasiswaRequest $request, StoreMasterDataMahasiswaAction $action)
    {
        $action->handle($request->validated());

        return Inertia::render('menu/master-data-mahasiswa/create');
    }

    /**
     * Display the specified resource.
     */
    public function show(MasterDataMahasiswa $masterDataMahasiswa)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(MasterDataMahasiswa $masterDataMahasiswa)
    {
        return Inertia::render('menu/master-data-mahasiswa/edit', [
            'mahasiswa' => $masterDataMahasiswa,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateMasterDataMahasiswaRequest $request, MasterDataMahasiswa $masterDataMahasiswa)
    {
        $masterDataMahasiswa->update($request->validated());

        return to_route('master-data-mahasiswa.index')->with('success', 'Data mahasiswa berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(MasterDataMahasiswa $masterDataMahasiswa)
    {
        $masterDataMahasiswa->delete();

        return back()->with('success', 'Data mahasiswa berhasil dihapus.');
    }

    public function import(ImportMasterDataMahasiswaRequest $request, ImportMasterDataMahasiswaAction $action)
    {
        $result = $action->handle($request->file('file'));

        if (! empty($result['failures'])) {
            return back()->with([
                'importResult' => $result,
            ]);
        }

        return back()->with('success', "Berhasil mengimpor {$result['imported']} data mahasiswa.");
    }
}
