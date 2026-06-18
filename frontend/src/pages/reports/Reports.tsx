import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  FileBarChart2, ArrowLeftRight, Warehouse, AlertTriangle,
  TrendingUp, TrendingDown, MapPin, Calendar, RefreshCw,
} from 'lucide-react';
import api from '../../api/axios';
import { CONTAINER_SIZE_LABELS } from '../../types';

interface ReportData {
  period: { from: string; to: string };
  movements: {
    total: number;
    in: number;
    out: number;
    topLocations: { location: { name: string; code: string }; count: number }[];
    recent: {
      id: string;
      movementCode: string;
      type: 'IN' | 'OUT';
      movementDate: string;
      container: { containerNumber: string; size: string };
      location: { name: string; code: string };
    }[];
  };
  storage: { active: number; releasedInPeriod: number };
  demurrage: {
    running: number;
    settledInPeriod: number;
    waivedInPeriod: number;
    runningList: {
      id: string;
      startDate: string;
      dailyRate: number;
      currency: string;
      freeDays: number;
      container: { containerNumber: string; size: string };
      location: { name: string; code: string };
    }[];
  };
}

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: number | string; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={18} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-black text-gray-800">{value}</p>
        <p className="text-xs font-semibold text-gray-500 mt-0.5">{label}</p>
        {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function daysSince(dateStr: string) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86_400_000);
}

export default function Reports() {
  const today = format(new Date(), 'yyyy-MM-dd');
  const firstOfMonth = format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd');

  const [from, setFrom] = useState(firstOfMonth);
  const [to,   setTo]   = useState(today);
  const [applied, setApplied] = useState({ from: firstOfMonth, to: today });

  const { data, isLoading, refetch, isFetching } = useQuery<ReportData>({
    queryKey: ['reports', applied],
    queryFn: () =>
      api.get('/reports', { params: { from: applied.from, to: applied.to } }).then((r) => r.data.data),
  });

  const applyFilter = () => setApplied({ from, to });

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-ckb-teal flex items-center justify-center">
            <FileBarChart2 size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-800">Laporan Operasional</h1>
            <p className="text-xs text-gray-500">Ringkasan pergerakan, penyimpanan, dan demurrage</p>
          </div>
        </div>
        <button onClick={() => refetch()} disabled={isFetching}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
          <RefreshCw size={13} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Date range filter */}
      <div className="card p-4 mb-5 flex flex-wrap items-end gap-3">
        <div>
          <label className="label">Dari Tanggal</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label">Sampai Tanggal</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input" />
        </div>
        <button onClick={applyFilter} className="btn-primary">
          <Calendar size={14} /> Terapkan Filter
        </button>
        {/* Shortcuts */}
        {[
          { label: 'Bulan Ini', f: firstOfMonth, t: today },
          { label: '30 Hari', f: format(new Date(Date.now() - 30 * 86400000), 'yyyy-MM-dd'), t: today },
          { label: '7 Hari',  f: format(new Date(Date.now() -  7 * 86400000), 'yyyy-MM-dd'), t: today },
        ].map((s) => (
          <button key={s.label} onClick={() => { setFrom(s.f); setTo(s.t); setApplied({ from: s.f, to: s.t }); }}
            className="px-3 py-2 text-xs rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors">
            {s.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-40 text-gray-400">Memuat laporan...</div>
      ) : data ? (
        <>
          {/* Period label */}
          <p className="text-xs text-gray-400 mb-4">
            Periode: {format(new Date(data.period.from), 'd MMM yyyy', { locale: localeId })} —{' '}
            {format(new Date(data.period.to), 'd MMM yyyy', { locale: localeId })}
          </p>

          {/* Summary cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total Pergerakan" value={data.movements.total}
              sub={`${data.movements.in} masuk, ${data.movements.out} keluar`}
              icon={ArrowLeftRight} color="bg-ckb-teal" />
            <StatCard label="Container Tersimpan" value={data.storage.active}
              sub={`${data.storage.releasedInPeriod} dirilis periode ini`}
              icon={Warehouse} color="bg-blue-500" />
            <StatCard label="Demurrage Berjalan" value={data.demurrage.running}
              icon={AlertTriangle} color="bg-amber-500" />
            <StatCard label="Demurrage Selesai" value={data.demurrage.settledInPeriod}
              sub={`${data.demurrage.waivedInPeriod} diwaiver`}
              icon={FileBarChart2} color="bg-green-500" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            {/* Movement breakdown */}
            <div className="card p-5">
              <h2 className="font-bold text-gray-800 mb-4 text-sm">Pergerakan IN vs OUT</h2>
              <div className="flex gap-4 mb-4">
                <div className="flex-1 rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-center">
                  <TrendingDown size={20} className="text-emerald-600 mx-auto mb-1" />
                  <p className="text-2xl font-black text-emerald-700">{data.movements.in}</p>
                  <p className="text-xs text-emerald-600 font-semibold">Container Masuk (IN)</p>
                </div>
                <div className="flex-1 rounded-xl bg-red-50 border border-red-100 p-4 text-center">
                  <TrendingUp size={20} className="text-red-500 mx-auto mb-1" />
                  <p className="text-2xl font-black text-red-600">{data.movements.out}</p>
                  <p className="text-xs text-red-500 font-semibold">Container Keluar (OUT)</p>
                </div>
              </div>
              {/* Progress bar */}
              {data.movements.total > 0 && (
                <div>
                  <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${(data.movements.in / data.movements.total) * 100}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                    <span>{Math.round((data.movements.in / data.movements.total) * 100)}% IN</span>
                    <span>{Math.round((data.movements.out / data.movements.total) * 100)}% OUT</span>
                  </div>
                </div>
              )}
            </div>

            {/* Top locations */}
            <div className="card p-5">
              <h2 className="font-bold text-gray-800 mb-4 text-sm flex items-center gap-2">
                <MapPin size={14} className="text-ckb-teal" /> Top Lokasi Pergerakan
              </h2>
              {data.movements.topLocations.length === 0 ? (
                <p className="text-gray-400 text-sm">Tidak ada data</p>
              ) : (
                <div className="space-y-2.5">
                  {data.movements.topLocations.map((loc, i) => {
                    const max = data.movements.topLocations[0].count;
                    return (
                      <div key={i}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold text-gray-700">{loc.location.name}</span>
                          <span className="text-gray-500 font-mono">{loc.count}x</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                          <div className="h-full bg-ckb-teal rounded-full"
                            style={{ width: `${(loc.count / max) * 100}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Recent movements table */}
          <div className="card p-0 overflow-hidden mb-5">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-800 text-sm">Riwayat Pergerakan Terbaru</h2>
              <span className="text-xs text-gray-400">{data.movements.recent.length} entri</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Kode', 'Container', 'Ukuran', 'Tipe', 'Lokasi', 'Tanggal'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.movements.recent.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-8 text-gray-400">Tidak ada pergerakan di periode ini</td></tr>
                  ) : data.movements.recent.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">{m.movementCode}</td>
                      <td className="px-4 py-3 font-semibold text-gray-800">{m.container.containerNumber}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {CONTAINER_SIZE_LABELS[m.container.size as keyof typeof CONTAINER_SIZE_LABELS] ?? m.container.size}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                          m.type === 'IN'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-600 border-red-200'
                        }`}>
                          {m.type === 'IN' ? <TrendingDown size={10} /> : <TrendingUp size={10} />}
                          {m.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600">{m.location.name}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {format(new Date(m.movementDate), 'd MMM yyyy HH:mm', { locale: localeId })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Running demurrage table */}
          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                <AlertTriangle size={14} className="text-amber-500" /> Demurrage Sedang Berjalan
              </h2>
              <span className="text-xs text-gray-400">{data.demurrage.running} aktif</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    {['Container', 'Ukuran', 'Lokasi', 'Free Days', 'Tarif/Hari', 'Hari Berjalan', 'Est. Biaya'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {data.demurrage.runningList.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-8 text-gray-400">Tidak ada demurrage aktif</td></tr>
                  ) : data.demurrage.runningList.map((d) => {
                    const runDays   = Math.max(0, daysSince(d.startDate) - d.freeDays);
                    const estAmount = runDays * Number(d.dailyRate);
                    return (
                      <tr key={d.id} className="hover:bg-amber-50/50 transition-colors">
                        <td className="px-4 py-3 font-semibold text-gray-800">{d.container.containerNumber}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">
                          {CONTAINER_SIZE_LABELS[d.container.size as keyof typeof CONTAINER_SIZE_LABELS] ?? d.container.size}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-600">{d.location.name}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{d.freeDays} hari</td>
                        <td className="px-4 py-3 text-xs font-mono text-gray-700">
                          {d.currency} {Number(d.dailyRate).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-bold ${runDays > 10 ? 'text-red-600' : runDays > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                            {runDays} hari
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs font-bold font-mono text-red-600">
                          {d.currency} {estAmount.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
