import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import {
  ArrowLeft, Container, TrendingDown, TrendingUp, Warehouse,
  AlertTriangle, MapPin, Clock, CheckCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { CONTAINER_SIZE_LABELS, CONTAINER_TYPE_LABELS } from '../../types';

interface HistoryContainer {
  id: string;
  containerNumber: string;
  size: string;
  type: string;
  condition: string;
  status: string;
  shippingLine?: { name: string; code: string };
  vendor?: { name: string; code: string };
  notes?: string;
  createdAt: string;
  movements: {
    id: string;
    movementCode: string;
    type: 'IN' | 'OUT';
    movementDate: string;
    truckPlate?: string;
    driverName?: string;
    sealNumber?: string;
    bookingNumber?: string;
    blNumber?: string;
    notes?: string;
    location: { name: string; code: string; city: string };
  }[];
  storages: {
    id: string;
    startDate: string;
    endDate?: string;
    bayNumber?: string;
    rowNumber?: string;
    tierNumber?: string;
    status: string;
    notes?: string;
    location: { name: string; code: string; city: string };
  }[];
  demurrages: {
    id: string;
    startDate: string;
    endDate?: string;
    freeDays: number;
    dailyRate: number;
    currency: string;
    totalDays?: number;
    totalAmount?: number;
    status: string;
    invoiceNumber?: string;
    notes?: string;
    location: { name: string; code: string; city: string };
  }[];
}

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE:         'bg-green-100 text-green-700 border-green-200',
  IN_USE:            'bg-blue-100 text-blue-700 border-blue-200',
  IN_STORAGE:        'bg-amber-100 text-amber-700 border-amber-200',
  IN_TRANSIT:        'bg-purple-100 text-purple-700 border-purple-200',
  UNDER_MAINTENANCE: 'bg-red-100 text-red-700 border-red-200',
};

const CONDITION_COLORS: Record<string, string> = {
  GOOD:         'bg-green-100 text-green-700 border-green-200',
  DAMAGED:      'bg-red-100 text-red-700 border-red-200',
  UNDER_REPAIR: 'bg-amber-100 text-amber-700 border-amber-200',
  SCRAP:        'bg-gray-100 text-gray-600 border-gray-200',
};

const DEMURRAGE_COLORS: Record<string, string> = {
  RUNNING:  'bg-amber-100 text-amber-700 border-amber-200',
  SETTLED:  'bg-green-100 text-green-700 border-green-200',
  WAIVED:   'bg-blue-100 text-blue-700 border-blue-200',
  DISPUTED: 'bg-red-100 text-red-700 border-red-200',
};

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${color}`}>
      {label}
    </span>
  );
}

export default function ContainerHistory() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: container, isLoading } = useQuery<HistoryContainer>({
    queryKey: ['container-history', id],
    queryFn: () => api.get(`/containers/${id}/history`).then((r) => r.data.data),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-ckb-teal border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          Memuat riwayat container...
        </div>
      </div>
    );
  }

  if (!container) {
    return (
      <div className="text-center py-16 text-gray-400">
        <Container size={40} className="mx-auto mb-2 opacity-30" />
        <p>Container tidak ditemukan</p>
      </div>
    );
  }

  return (
    <div>
      {/* Back button */}
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-5 transition-colors">
        <ArrowLeft size={16} /> Kembali ke Daftar Container
      </button>

      {/* Container info card */}
      <div className="card p-6 mb-6">
        <div className="flex flex-wrap items-start gap-4 justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-ckb-teal flex items-center justify-center flex-shrink-0">
              <Container size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-800">{container.containerNumber}</h1>
              <div className="flex flex-wrap gap-2 mt-1.5">
                <Badge label={CONTAINER_SIZE_LABELS[container.size as keyof typeof CONTAINER_SIZE_LABELS] ?? container.size}
                  color="bg-gray-100 text-gray-600 border-gray-200" />
                <Badge label={CONTAINER_TYPE_LABELS[container.type as keyof typeof CONTAINER_TYPE_LABELS] ?? container.type}
                  color="bg-gray-100 text-gray-600 border-gray-200" />
                <Badge label={container.status.replace(/_/g, ' ')} color={STATUS_COLORS[container.status] ?? 'bg-gray-100 text-gray-600 border-gray-200'} />
                <Badge label={container.condition.replace(/_/g, ' ')} color={CONDITION_COLORS[container.condition] ?? 'bg-gray-100 text-gray-600 border-gray-200'} />
              </div>
            </div>
          </div>
          <div className="text-right text-xs text-gray-400">
            <p>Terdaftar: {format(new Date(container.createdAt), 'd MMM yyyy', { locale: localeId })}</p>
            {container.shippingLine && <p>Shipping Line: <span className="font-semibold text-gray-600">{container.shippingLine.name}</span></p>}
            {container.vendor && <p>Vendor: <span className="font-semibold text-gray-600">{container.vendor.name}</span></p>}
          </div>
        </div>
        {container.notes && (
          <p className="mt-3 text-sm text-gray-500 border-t border-gray-100 pt-3">{container.notes}</p>
        )}

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
          {[
            { label: 'Total Pergerakan', value: container.movements.length, icon: ArrowLeft, color: 'text-ckb-teal' },
            { label: 'Riwayat Penyimpanan', value: container.storages.length, icon: Warehouse, color: 'text-blue-500' },
            { label: 'Riwayat Demurrage', value: container.demurrages.length, icon: AlertTriangle, color: 'text-amber-500' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
              <p className="text-[11px] text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Movements */}
        <div className="xl:col-span-2 card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
            <TrendingDown size={15} className="text-ckb-teal" />
            <h2 className="font-bold text-gray-800 text-sm">Riwayat Pergerakan</h2>
            <span className="ml-auto text-xs text-gray-400">{container.movements.length} entri</span>
          </div>
          {container.movements.length === 0 ? (
            <div className="py-10 text-center text-gray-400 text-sm">Belum ada pergerakan</div>
          ) : (
            <div className="divide-y divide-gray-50">
              {container.movements.map((m) => (
                <div key={m.id} className="px-5 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      m.type === 'IN' ? 'bg-emerald-100' : 'bg-red-100'
                    }`}>
                      {m.type === 'IN'
                        ? <TrendingDown size={14} className="text-emerald-600" />
                        : <TrendingUp   size={14} className="text-red-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                          m.type === 'IN'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-red-50 text-red-600 border-red-200'
                        }`}>{m.type}</span>
                        <span className="font-mono text-xs text-gray-400">{m.movementCode}</span>
                        <span className="ml-auto text-xs text-gray-400 flex items-center gap-1">
                          <Clock size={10} />
                          {format(new Date(m.movementDate), 'd MMM yyyy HH:mm', { locale: localeId })}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-sm">
                        <MapPin size={11} className="text-gray-400 flex-shrink-0" />
                        <span className="font-semibold text-gray-700">{m.location.name}</span>
                        <span className="text-gray-400 text-xs">({m.location.code})</span>
                      </div>
                      {(m.truckPlate || m.driverName) && (
                        <p className="text-xs text-gray-400 mt-1">
                          {m.truckPlate && <span>Truk: <strong className="text-gray-600">{m.truckPlate}</strong></span>}
                          {m.truckPlate && m.driverName && ' · '}
                          {m.driverName && <span>Driver: <strong className="text-gray-600">{m.driverName}</strong></span>}
                        </p>
                      )}
                      {(m.bookingNumber || m.blNumber || m.sealNumber) && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {m.bookingNumber && <span>Booking: <strong className="text-gray-600">{m.bookingNumber}</strong></span>}
                          {m.bookingNumber && m.blNumber && ' · '}
                          {m.blNumber && <span>BL: <strong className="text-gray-600">{m.blNumber}</strong></span>}
                          {m.sealNumber && <span> · Seal: <strong className="text-gray-600">{m.sealNumber}</strong></span>}
                        </p>
                      )}
                      {m.notes && <p className="text-xs text-gray-400 mt-0.5 italic">{m.notes}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column: Storage + Demurrage */}
        <div className="space-y-5">
          {/* Storage */}
          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <Warehouse size={14} className="text-blue-500" />
              <h2 className="font-bold text-gray-800 text-sm">Riwayat Penyimpanan</h2>
              <span className="ml-auto text-xs text-gray-400">{container.storages.length}</span>
            </div>
            {container.storages.length === 0 ? (
              <div className="py-8 text-center text-gray-400 text-sm">Belum ada penyimpanan</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {container.storages.map((s) => (
                  <div key={s.id} className="px-5 py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-gray-700">{s.location.name}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${
                        s.status === 'ACTIVE'
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-gray-100 text-gray-500 border-gray-200'
                      }`}>
                        {s.status === 'ACTIVE' ? 'Aktif' : 'Selesai'}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400">
                      {format(new Date(s.startDate), 'd MMM yyyy', { locale: localeId })}
                      {s.endDate ? ` → ${format(new Date(s.endDate), 'd MMM yyyy', { locale: localeId })}` : ' → Sekarang'}
                    </p>
                    {(s.bayNumber || s.rowNumber || s.tierNumber) && (
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Bay {s.bayNumber ?? '-'} / Row {s.rowNumber ?? '-'} / Tier {s.tierNumber ?? '-'}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Demurrage */}
          <div className="card p-0 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2">
              <AlertTriangle size={14} className="text-amber-500" />
              <h2 className="font-bold text-gray-800 text-sm">Riwayat Demurrage</h2>
              <span className="ml-auto text-xs text-gray-400">{container.demurrages.length}</span>
            </div>
            {container.demurrages.length === 0 ? (
              <div className="py-8 text-center text-gray-400 text-sm">Tidak ada demurrage</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {container.demurrages.map((d) => (
                  <div key={d.id} className="px-5 py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-gray-700">{d.location.name}</span>
                      <Badge label={d.status} color={DEMURRAGE_COLORS[d.status] ?? 'bg-gray-100 text-gray-600 border-gray-200'} />
                    </div>
                    <p className="text-[11px] text-gray-400">
                      {format(new Date(d.startDate), 'd MMM yyyy', { locale: localeId })}
                      {d.endDate ? ` → ${format(new Date(d.endDate), 'd MMM yyyy', { locale: localeId })}` : ' → Sekarang'}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Free: {d.freeDays} hari · Rate: {d.currency} {Number(d.dailyRate).toLocaleString()}/hari
                    </p>
                    {(d.totalDays != null || d.totalAmount != null) && (
                      <p className="text-[11px] font-semibold mt-0.5 text-red-600">
                        {d.totalDays != null && `${d.totalDays} hari · `}
                        {d.totalAmount != null && `${d.currency} ${Number(d.totalAmount).toLocaleString()}`}
                      </p>
                    )}
                    {d.invoiceNumber && (
                      <p className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                        <CheckCircle size={10} className="text-green-500" /> Invoice: {d.invoiceNumber}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
