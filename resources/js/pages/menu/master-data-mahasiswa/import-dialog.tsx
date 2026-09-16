import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { UploadCloud, FileSpreadsheet, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImportFailure {
    row: number;
    field: string;
    errors: string[];
}

interface ImportResult {
    imported: number;
    failures: ImportFailure[];
}

export function ImportMasterDataMahasiswaDialog() {
    const [open, setOpen] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [result, setResult] = useState<ImportResult | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{ file: File | null }>({
        file: null,
    });

    const handleFile = (file: File | null) => {
        setResult(null);
        setData('file', file);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('master-data-mahasiswa.import'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: (page) => {
                const flash = page.props.importResult as ImportResult | undefined;
                if (flash) setResult(flash);
                else {
                    reset();
                    setOpen(false);
                }
            },
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                setOpen(value);
                if (!value) {
                    reset();
                    setResult(null);
                }
            }}
        >
            <DialogTrigger asChild>
                <Button variant="outline" className="h-8">
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Import Excel
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Import Data Mahasiswa</DialogTitle>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <Label htmlFor="file" className="sr-only">
                            File Excel
                        </Label>
                        <label
                            htmlFor="file"
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setIsDragging(false);
                                handleFile(e.dataTransfer.files?.[0] ?? null);
                            }}
                            className={cn(
                                'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center transition-colors',
                                isDragging ? 'border-emerald-500 bg-emerald-50' : 'border-muted-foreground/25 hover:border-muted-foreground/40',
                            )}
                        >
                            <FileSpreadsheet className="h-8 w-8 text-muted-foreground" />
                            <p className="text-sm font-medium">
                                {data.file ? data.file.name : 'Klik atau tarik file ke sini'}
                            </p>
                            <p className="text-xs text-muted-foreground">Format .xlsx, .xls, .csv — maks 5MB</p>
                            <input
                                id="file"
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                className="hidden"
                                onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
                            />
                        </label>
                        {errors.file && <p className="mt-1 text-sm text-destructive">{errors.file}</p>}
                    </div>

                    {result && result.failures.length > 0 && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>
                                {result.imported} berhasil, {result.failures.length} gagal
                            </AlertTitle>
                            <AlertDescription>
                                <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs">
                                    {result.failures.map((f, i) => (
                                        <li key={i}>
                                            Baris {f.row}: {f.errors.join(', ')}
                                        </li>
                                    ))}
                                </ul>
                            </AlertDescription>
                        </Alert>
                    )}

                    <DialogFooter>
                        <Button type="submit" disabled={!data.file || processing} className="bg-emerald-600 hover:bg-emerald-700">
                            {processing ? 'Mengimpor...' : 'Import Sekarang'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}