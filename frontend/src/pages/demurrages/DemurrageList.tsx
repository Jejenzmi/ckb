import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { DemurrageStatusBadge } from '../../components/common/Badge';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import api from '../../api/axios';
import { ContainerDemurrage, DEMURRAGE_STATUS_LABELS } from '../../types';

export default function DemurrageList() {
  const { canAddFinancial, canEditFinancial, canDeleteFinancial, canSettleFinancial } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<ContainerDemurrage | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [settleId, setSettleId] = useState<string | null>(null);
  const qc = useQueryClient();

  const list = useList<ContainerDemurrage>({ endpoint: '/demurrages', queryKey: 'demurrages' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'demurrages', endpoint: '/demurrages' });

  const settleMutation = useMutation({
    mutationFn: (id: string) => api.put(`/demurrages/${id}/settle`).then((r) => r.data),
    onSuccess: () => { toast.success('Demurrage berhasil diselesaikan'); qc.invalidateQueries({ queryKey: ['demurrages'] }); setSettleId(null); },
    onError: () => toast.error('Gagal menyelesaikan demurrage'),
  });

  const { data: containers } = useQuery({ queryKey: ['containers-all'], queryFn: () => api.get('/containers', { params: { limit: 200 } }).then((r) => r.data.data) });
  const { data: locations } = useQuery({ queryKey: ['locations-all'], queryFn: () => api.get('/locations', { params: { limit: 100 } }).then((r) => r.data.data) });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<ContainerDemurrage, 'id' | 'createdAt'>>();

  const openAdd = () => {
    setEditItem(null);
    reset({ freeDays: 0, currency: 'USD', status: 'RUNNING', startDate: format(new Date(), "yyyy-MM-dd'T'HH:mm") });
    setModalOpen(true);
  };
  const openEdit = (item: ContainerDemurrage) => {
    if (!canEditFinancial) return;
    setEditItem(item);
    reset({ ...item, startDate: format(new Date(item.startDate), "yyyy-MM-dd'T'HH:mm") });
    setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<ContainerDemurrage, 'id' | 'createdAt'>) => {
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: data as Record<string, unknown> });
    else await createMutation.mutateAsync(data as Record<string, unknown>);
    closeModal();
  };

  const formatAmount = (amount: number | undefined, currency: string) => {
    if (!amount) return '-';
    if (currency === 'USD') return `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 0 })}`;
    return `Rp ${Number(amount).toLocaleString('id-ID')}`;
  };

  const hasActions = canEditFinancial || canDeleteFinancial || canSettleFinancial;

  const columns = [
    { key: 'container', label: 'Container', render: (r: ContainerDemurrage) => <span className="font-mono font-semibold">{r.container?.containerNumber}</span> },
    { key: 'location', label: 'Lokasi', render: (r: ContainerDemurrage) => r.location?.name || '-' },
    { key: 'freeDays', label: 'Free Days', render: (r: ContainerDemurrage) => `${r.freeDays} hari` },
    { key: 'startDate', label: 'Mulai', render: (r: ContainerDemurrage) => format(new Date(r.startDate), 'dd/MM/yyyy') },
    { key: 'days', label: 'Hari Berjalan', render: (r: ContainerDemurrage) => <span className={`font-semibold ${r.status === 'RUNNING' ? 'text-red-600' : 'text-gray-600'}`}>{r.calculatedDays || r.totalDays || 0} hari</span> },
    { key: 'dailyRate', label: 'Rate/Hari', render: (r: ContainerDemurrage) => formatAmount(Number(r.dailyRate), r.currency) },
    { key: 'totalAmount', label: 'Total', render: (r: ContainerDemurrage) => <span className="font-bold text-red-600">{formatAmount(Number(r.calculatedAmount || r.totalAmount), r.currency)}</span> },
    { key: 'status', label: 'Status', render: (r: ContainerDemurrage) => <DemurrageStatusBadge status={r.status} /> },
    ...(hasActions ? [{
      key: 'actions', label: '', render: (r: ContainerDemurrage) => (
        <div className="flex items-center gap-1 justify-end">
          {r.status === 'RUNNING' && canSettleFinancial && (
            <button onClick={(e) => { e.stopPropagation(); setSettleId(r.id); }} className="p-1.5 hover:bg-green-100 rounded-lg text-green-600" title="Settle"><CheckCircle size={14} /></button>
          )}
          {canEditFinancial && (
            <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600"><Pencil size={14} /></button>
          )}
          {canDeleteFinancial && (
            <button onClick={(e) => { e.stopPropagation(); setDeleteId(r.id); }} className="p-1.5 hover:bg-red-100 rounded-lg text-red-500"><Trash2 size={14} /></button>
          )}
        </div>
      ),
    }] : []),
  ];

  const runningDemurrages = list.data.filter((d) => d.status === 'RUNNING');
  const totalRunningAmount = runningDemurrages.reduce((sum, d) => sum + Number(d.calculatedAmount || 0), 0);

  return (
    <div>
      {runningDemurrages.length > 0 && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-red-600 text-lg">⚠️</span>
          </div>
          <div>
            <p className="font-semibold text-red-800">{runningDemurrages.length} demurrage sedang berjalan</p>
            <p className="text-red-600 text-sm">Total akumulasi: <strong>${totalRunningAmount.toLocaleString('en-US', { minimumFractionDigits: 0 })}</strong> (perkiraan)</p>
          </div>
        </div>
      )}

      <PageHeader
        title="Container Demurrage"
        subtitle="Kelola biaya demurrage container"
        onAdd={canAddFinancial ? openAdd : undefined}
        addLabel="Tambah Demurrage"
        search={list.search}
        onSearch={list.setSearch}
        onRefresh={() => list.refetch()}
        extra={
          <select className="select w-auto text-sm" onChange={(e) => list.setFilter('status', e.target.value)} defaultValue="">
            <option value="">Semua Status</option>
            {Object.entries(DEMURRAGE_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        }
      />

      <div className="card p-0 overflow-hidden">
        <DataTable columns={columns} data={list.data} loading={list.isLoading} keyExtractor={(r) => r.id} onRowClick={canEditFinancial ? openEdit : undefined} emptyMessage="Belum ada data demurrage" meta={list.meta} onPageChange={list.setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Demurrage' : 'Tambah Demurrage'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Container *</label>
              <select {...register('containerId', { required: 'Wajib diisi' })} className="select">
                <option value="">-- Pilih Container --</option>
                {(containers || []).map((c: { id: string; containerNumber: string; size: string }) => <option key={c.id} value={c.id}>{c.containerNumber} ({c.size})</option>)}
              </select>
              {errors.containerId && <p className="text-red-500 text-xs mt-1">{errors.containerId.message}</p>}
            </div>
            <div className="col-span-2">
              <label className="label">Lokasi *</label>
              <select {...register('locationId', { required: 'Wajib diisi' })} className="select">
                <option value="">-- Pilih Lokasi --</option>
                {(locations || []).map((l: { id: string; name: string; code: string }) => <option key={l.id} value={l.id}>{l.code} - {l.name}</option>)}
              </select>
              {errors.locationId && <p className="text-red-500 text-xs mt-1">{errors.locationId.message}</p>}
            </div>
            <div>
              <label className="label">Free Days</label>
              <input {...register('freeDays', { valueAsNumber: true })} type="number" min="0" className="input" defaultValue={0} />
            </div>
            <div>
              <label className="label">Rate per Hari *</label>
              <input {...register('dailyRate', { required: 'Wajib diisi', valueAsNumber: true })} type="number" step="0.01" className="input" placeholder="150" />
              {errors.dailyRate && <p className="text-red-500 text-xs mt-1">{errors.dailyRate.message}</p>}
            </div>
            <div>
              <label className="label">Mata Uang</label>
              <select {...register('currency')} className="select">
                <option value="USD">USD</option>
                <option value="IDR">IDR</option>
              </select>
            </div>
            <div>
              <label className="label">Tanggal Mulai *</label>
              <input {...register('startDate', { required: 'Wajib diisi' })} type="datetime-local" className="input" />
              {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>}
            </div>
            <div>
              <label className="label">No. Invoice</label>
              <input {...register('invoiceNumber')} className="input" placeholder="INV-2024-001" />
            </div>
            <div>
              <label className="label">Status</label>
              <select {...register('status')} className="select">
                <option value="RUNNING">Running</option>
                <option value="SETTLED">Settled</option>
                <option value="WAIVED">Waived</option>
                <option value="DISPUTED">Disputed</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Catatan</label>
              <textarea {...register('notes')} className="input resize-none" rows={2} placeholder="Catatan..." />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <button type="button" onClick={closeModal} className="btn-secondary">Batal</button>
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary">
              {(createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : editItem ? 'Perbarui' : 'Simpan'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!settleId} onClose={() => setSettleId(null)} title="Selesaikan Demurrage" size="sm">
        <p className="text-gray-600 mb-6">Yakin ingin menyelesaikan demurrage ini? Total hari dan biaya akan dihitung otomatis.</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setSettleId(null)} className="btn-secondary">Batal</button>
          <button onClick={() => settleId && settleMutation.mutate(settleId)} disabled={settleMutation.isPending} className="btn-primary">
            {settleMutation.isPending ? 'Memproses...' : 'Selesaikan'}
          </button>
        </div>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Konfirmasi Hapus" size="sm">
        <p className="text-gray-600 mb-6">Yakin ingin menghapus data demurrage ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }} disabled={deleteMutation.isPending} className="btn-danger">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
