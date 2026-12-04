import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface Citizen {
  id: string;
  nik: string;
  name: string;
  gender: string;
  address: string;
  rt: string;
  rw: string;
  isAlive: boolean;
}

interface CitizensResponse {
  data: Citizen[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

async function getCitizens(page = 1): Promise<CitizensResponse> {
  const response = await apiClient.get<CitizensResponse>(`/citizens?page=${page}&limit=10`);
  return response.data;
}

export default async function CitizensPage() {
  let citizens: Citizen[] = [];
  let total = 0;
  let totalPages = 0;
  let page = 1;
  let apiError = false;

  try {
    const result = await getCitizens();
    citizens = result.data;
    total = result.total;
    totalPages = result.totalPages;
    page = result.page;
  } catch {
    apiError = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Data Penduduk</h1>
          <p className="text-muted-foreground">
            Kelola data penduduk desa
          </p>
        </div>
        <Button asChild>
          <Link href="/citizens/create">Tambah Penduduk</Link>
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
        <Input placeholder="Cari nama atau NIK..." className="max-w-sm" />

        <Card>
          <CardHeader>
            <CardTitle>Daftar Penduduk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">NIK</th>
                    <th className="text-left p-2">Nama</th>
                    <th className="text-left p-2">JK</th>
                    <th className="text-left p-2">Alamat</th>
                    <th className="text-left p-2">RT/RW</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {citizens.map((c) => (
                    <tr key={c.id} className="border-b">
                      <td className="p-2">{c.nik}</td>
                      <td className="p-2">{c.name}</td>
                      <td className="p-2">{c.gender === 'LAKI_LAKI' ? 'L' : 'P'}</td>
                      <td className="p-2">{c.address}</td>
                      <td className="p-2">{c.rt}/{c.rw}</td>
                      <td className="p-2">
                        <Badge variant={c.isAlive ? 'default' : 'destructive'}>
                          {c.isAlive ? 'Hidup' : 'Meninggal'}
                        </Badge>
                      </td>
                      <td className="p-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/citizens/${c.id}`}>Detail</Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {total > 0 && (
          <p className="text-sm text-muted-foreground">
            Menampilkan {citizens.length} dari {total} penduduk
          </p>
        )}
      </div>
    </div>
  );
}
