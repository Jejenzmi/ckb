import { useQuery } from '@tanstack/react-query';
import { Container, MapPin, Building2, Ship, Warehouse, AlertTriangle, TrendingUp, ArrowUpRight } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CONTAINER_SIZE_LABELS, ContainerSize } from '../types';

interface DashboardData {
  summary: {
    totalContainers: number; totalLocations: number; totalVendors: number;
    totalShippingLines: number; activeStorages: number; runningDemurrages: number;
  };
  containersByStatus: Array<{ status: string; _count: { id: number } }>;
  containersBySize: Array<{ size: ContainerSize; _count: { id: number } }>;
  monthlyMovements: Array<{ type: string; _count: { id: number } }>;
  recentMovements: Array<{
    id: string; movementCode: string; type: string; movementDate: string;
    container: { containerNumber: string; size: string };
    location: { name: string };
  }>;
}

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE:        '#006766',
  IN_STORAGE:       '#007F7E',
  IN_USE:           '#00A89A',
  IN_TRANSIT:       '#0E6555',
  UNDER_MAINTENANCE:'#9ca3af',
};
const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: 'Available', IN_STORAGE: 'In Storage',
  IN_USE: 'In Use', IN_TRANSIT: 'In Transit', UNDER_MAINTENANCE: 'Maintenance',
};

function StatCard({
  icon: Icon, label, value, bgStyle, sub, alert,
}: {
  icon: typeof Container; label: string; value: number | string;
  bgStyle: string; sub?: string; alert?: boolean;
}) {
  return (
    <div className={`card flex items-center gap-4 relative overflow-hidden ${alert ? 'border-red-200' : ''}`}>
      {alert && <div className="absolute top-0 left-0 right-0 h-0.5 bg-red-400" />}
      <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-white" style={{ background: bgStyle }}>
        <Icon size={19} />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-black text-ckb-dark tracking-tight">{value}</p>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{label}</p>
        {sub && <p className={`text-xs font-semibold mt-0.5 ${alert ? 'text-red-500' : 'text-ckb-teal'}`}>{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard/summary').then((r) => r.data.data as DashboardData),
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-36 bg-white rounded-2xl border border-gray-100" />
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-24 bg-gray-50" />)}
        </div>
      </div>
    );
  }

  const s = data?.summary;
  const pieData = (data?.containersByStatus || []).map((d) => ({
    name: STATUS_LABELS[d.status] || d.status,
    value: d._count.id,
    color: STATUS_COLORS[d.status] || '#d1d5db',
  }));
  const sizeData = (data?.containersBySize || []).map((d) => ({
    name: CONTAINER_SIZE_LABELS[d.size] || d.size,
    value: d._count.id,
  }));

  return (
    <div className="space-y-5">

      {/* ── Welcome banner ── */}
      <div
        className="rounded-2xl p-6 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #061922 0%, #006766 70%, #007F7E 100%)' }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-ckb-teal-mid" />
        <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full opacity-10 bg-white" />
        <div className="absolute right-32 bottom-0 w-28 h-28 rounded-full opacity-5 bg-ckb-teal-light" />

        <div className="flex items-center justify-between relative z-10">
          <div>
            <p className="text-ckb-teal-light text-xs font-bold uppercase tracking-widest mb-1">
              PT Cipta Krida Bahari
            </p>
            <h2 className="text-xl font-black text-white">Container Management System</h2>
            <p className="text-white/50 text-sm mt-1 capitalize">
              {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
            </p>
          </div>
          <div className="hidden md:block">
            <div className="bg-white rounded-2xl px-4 py-2.5 shadow-lg">
              <img src="/ckb-logo.png" alt="CKB" className="h-10 w-auto" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={Container}      label="Total Container"    value={s?.totalContainers || 0}   bgStyle="linear-gradient(135deg,#006766,#007F7E)" />
        <StatCard icon={MapPin}         label="Lokasi Aktif"       value={s?.totalLocations || 0}    bgStyle="linear-gradient(135deg,#0E6555,#006766)" />
        <StatCard icon={Building2}      label="Vendor"             value={s?.totalVendors || 0}      bgStyle="linear-gradient(135deg,#007F7E,#00A89A)" />
        <StatCard icon={Ship}           label="Shipping Line"      value={s?.totalShippingLines || 0} bgStyle="linear-gradient(135deg,#061922,#0E2433)" />
        <StatCard icon={Warehouse}      label="Di Storage"         value={s?.activeStorages || 0}    bgStyle="linear-gradient(135deg,#00A89A,#00C0AD)" />
        <StatCard icon={AlertTriangle}  label="Demurrage Aktif"    value={s?.runningDemurrages || 0}
          bgStyle="linear-gradient(135deg,#dc2626,#ef4444)"
          sub={s?.runningDemurrages ? 'Perlu perhatian!' : undefined}
          alert={!!s?.runningDemurrages}
        />
      </div>

      {/* ── Charts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Pie: Status */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-ckb-teal rounded-full" />
            <h3 className="font-bold text-ckb-dark text-sm">Status Container</h3>
          </div>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={78} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} unit`, '']} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-1 gap-1.5 mt-2">
                {pieData.map((d) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs text-gray-600">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
                    <span className="truncate">{d.name}</span>
                    <span className="ml-auto font-bold text-ckb-dark">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-300 text-sm">Belum ada data</div>
          )}
        </div>

        {/* Bar: Ukuran */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-ckb-teal rounded-full" />
            <h3 className="font-bold text-ckb-dark text-sm">Container per Ukuran</h3>
          </div>
          {sizeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={sizeData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="value" name="Jumlah" fill="#006766" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-300 text-sm">Belum ada data</div>
          )}
        </div>

        {/* Bar: Pergerakan */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-ckb-teal rounded-full" />
            <h3 className="font-bold text-ckb-dark text-sm">Pergerakan (6 Bulan)</h3>
          </div>
          {(data?.monthlyMovements || []).length > 0 ? (
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={data?.monthlyMovements.map((m) => ({ type: m.type, jumlah: m._count.id }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="type" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="jumlah" name="Pergerakan" fill="#007F7E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-300 text-sm">Belum ada data</div>
          )}
        </div>
      </div>

      {/* ── Recent Movements ── */}
      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-1 h-4 bg-ckb-teal rounded-full" />
          <h3 className="font-bold text-ckb-dark text-sm">Pergerakan Terbaru</h3>
          <span className="ml-auto text-xs text-gray-400 flex items-center gap-1">
            <TrendingUp size={12} /> Live
          </span>
        </div>
        {(data?.recentMovements || []).length === 0 ? (
          <div className="text-center py-10">
            <ArrowUpRight size={32} className="mx-auto text-gray-200 mb-2" />
            <p className="text-gray-300 text-sm">Belum ada pergerakan container</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="pb-2.5 text-left text-[11px] font-bold text-gray-400 uppercase tracking-wider">Kode</th>
                  <th className="pb-2.5 text-left text-[11px] font-bold text-gray-400 uppercase tracking-wider">Container</th>
                  <th className="pb-2.5 text-left text-[11px] font-bold text-gray-400 uppercase tracking-wider">Lokasi</th>
                  <th className="pb-2.5 text-left text-[11px] font-bold text-gray-400 uppercase tracking-wider">Tipe</th>
                  <th className="pb-2.5 text-left text-[11px] font-bold text-gray-400 uppercase tracking-wider">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data?.recentMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-ckb-teal-pale transition-colors">
                    <td className="py-2.5 font-mono text-xs text-gray-400">{m.movementCode?.split('-').slice(0,2).join('-')}</td>
                    <td className="py-2.5 font-bold font-mono text-ckb-dark">{m.container.containerNumber}</td>
                    <td className="py-2.5 text-gray-600">{m.location.name}</td>
                    <td className="py-2.5">
                      <span className={`badge text-xs ${m.type === 'IN'
                        ? 'bg-ckb-teal-pale text-ckb-teal'
                        : 'bg-orange-50 text-orange-600'}`
                      }>
                        {m.type === 'IN' ? '↓ IN' : '↑ OUT'}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-400 text-xs">
                      {format(new Date(m.movementDate), 'dd MMM yyyy HH:mm')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
