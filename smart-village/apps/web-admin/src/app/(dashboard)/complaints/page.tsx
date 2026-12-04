import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface Complaint {
  id: string;
  trackingNumber: string;
  category: string;
  subject: string;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REJECTED';
  citizen: {
    name: string;
    nik: string;
  };
  createdAt: string;
}

interface ComplaintsResponse {
  data: Complaint[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  IN_PROGRESS: 'bg-blue-100 text-blue-800',
  RESOLVED: 'bg-green-100 text-green-800',
  CLOSED: 'bg-gray-100 text-gray-800',
  REJECTED: 'bg-red-100 text-red-800',
};

async function getComplaints(): Promise<ComplaintsResponse> {
  const response = await apiClient.get<ComplaintsResponse>('/complaints?limit=10');
  return response.data;
}

export default async function ComplaintsPage() {
  let complaints: Complaint[] = [];
  let total = 0;
  let apiError = false;

  try {
    const result = await getComplaints();
    complaints = result.data;
    total = result.total;
  } catch {
    apiError = true;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pengaduan Masyarakat</h1>
          <p className="text-muted-foreground">
            Kelola laporan pengaduan warga
          </p>
        </div>
        <Button asChild>
          <Link href="/complaints/create">Ajukan Pengaduan</Link>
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
        <Input placeholder="Cari nomor tracking atau judul..." className="max-w-sm" />

        <Card>
          <CardHeader>
            <CardTitle>Daftar Pengaduan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">No. Tracking</th>
                    <th className="text-left p-2">Kategori</th>
                    <th className="text-left p-2">Judul</th>
                    <th className="text-left p-2">Pelapor</th>
                    <th className="text-left p-2">Tanggal</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((c) => (
                    <tr key={c.id} className="border-b">
                      <td className="p-2 font-mono">{c.trackingNumber}</td>
                      <td className="p-2">{c.category}</td>
                      <td className="p-2">{c.subject}</td>
                      <td className="p-2">{c.citizen.name}</td>
                      <td className="p-2">{new Date(c.createdAt).toLocaleDateString('id-ID')}</td>
                      <td className="p-2">
                        <Badge className={statusColors[c.status]}>
                          {c.status.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="p-2">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/complaints/${c.id}`}>Detail</Link>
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
            Belum ada data pengaduan.
          </div>
        )}
      </div>
    </div>
  );
}
