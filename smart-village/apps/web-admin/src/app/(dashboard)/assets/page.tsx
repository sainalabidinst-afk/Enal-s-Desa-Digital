import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface Asset {
  id: string;
  code: string;
  name: string;
  category: string;
  condition: string;
  villageId: string;
  createdAt: string;
}

interface AssetsResponse {
  data: Asset[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const conditionColors: Record<string, string> = {
  BARU: 'bg-green-100 text-green-800',
  BAI: 'bg-blue-100 text-blue-800',
  RUSAK_RINGAN: 'bg-yellow-100 text-yellow-800',
  RUSAK_BERAT: 'bg-red-100 text-red-800',
};

async function getAssets(): Promise<AssetsResponse> {
  const response = await apiClient.get<AssetsResponse>('/assets?limit=10');
  return response.data;
}

export default async function AssetsPage() {
  let assets: Asset[] = [];
  let total = 0;
  let apiError = false;

  try {
    const result = await getAssets();
    assets = result.data;
    total = result.total;
  } catch {
    apiError = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventaris Aset Desa</h1>
          <p className="text-muted-foreground">
            Kelola data aset desa
          </p>
        </div>
        <Button asChild>
          <Link href="/assets/create">Tambah Aset</Link>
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
        <Input placeholder="Cari kode atau nama aset..." className="max-w-sm" />

        <Card>
          <CardHeader>
            <CardTitle>Daftar Aset</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Kode</th>
                    <th className="text-left p-2">Nama</th>
                    <th className="text-left p-2">Kategori</th>
                    <th className="text-left p-2">Kondisi</th>
                    <th className="text-left p-2">Tanggal</th>
                    <th className="text-left p-2">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {assets.map((a) => (
                    <tr key={a.id} className="border-b">
                      <td className="p-2 font-mono">{a.code}</td>
                      <td className="p-2">{a.name}</td>
                      <td className="p-2">{a.category}</td>
                      <td className="p-2">
                        <Badge className={conditionColors[a.condition] || 'bg-gray-100 text-gray-800'}>
                          {a.condition.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="p-2">{new Date(a.createdAt).toLocaleDateString('id-ID')}</td>
                      <td className="p-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/assets/${a.id}`}>Detail</Link>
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
            Belum ada data aset.
          </div>
        )}
      </div>
    </div>
  );
}
