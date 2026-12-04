import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface Letter {
  id: string;
  letterNumber: string;
  subject: string;
  status: 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'SIGNED' | 'CANCELLED';
  citizen: {
    name: string;
    nik: string;
  };
  letterType: {
    name: string;
  };
  createdAt: string;
}

interface LettersResponse {
  data: Letter[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  IN_REVIEW: 'bg-blue-100 text-blue-800',
  APPROVED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  SIGNED: 'bg-purple-100 text-purple-800',
  CANCELLED: 'bg-gray-100 text-gray-800',
};

async function getLetters(): Promise<LettersResponse> {
  const response = await apiClient.get<LettersResponse>('/letters?limit=10');
  return response.data;
}

export default async function LettersPage() {
  let letters: Letter[] = [];
  let total = 0;
  let apiError = false;

  try {
    const result = await getLetters();
    letters = result.data;
    total = result.total;
  } catch {
    apiError = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pelayanan Surat</h1>
          <p className="text-muted-foreground">
            Kelola pengajuan surat desa
          </p>
        </div>
        <Button asChild>
          <Link href="/letters/create">Buat Surat</Link>
        </Button>
      </div>

      {apiError && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle>Koneksi ke server gagal</CardTitle>
          </CardHeader>
          <CardContent>
            Pastikan backend API berjalan di http://localhost:3001
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        <Input placeholder="Cari nomor surat atau pemohon..." className="max-w-sm" />

        <Card>
          <CardHeader>
            <CardTitle>Daftar Surat</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">No. Surat</th>
                    <th className="text-left p-2">Jenis</th>
                    <th className="text-left p-2">Pemohon</th>
                    <th className="text-left p-2">Tanggal</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {letters.map((l) => (
                    <tr key={l.id} className="border-b">
                      <td className="p-2 font-mono">{l.letterNumber}</td>
                      <td className="p-2">{l.letterType.name}</td>
                      <td className="p-2">{l.citizen.name}</td>
                      <td className="p-2">{new Date(l.createdAt).toLocaleDateString('id-ID')}</td>
                      <td className="p-2">
                        <Badge className={statusColors[l.status]}>
                          {l.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="p-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/letters/${l.id}`}>Detail</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {total === 0 && !apiError && (
          <div className="text-center py-8 text-muted-foreground">
            Belum ada data surat.
          </div>
        )}
      </div>
    </div>
  );
}
