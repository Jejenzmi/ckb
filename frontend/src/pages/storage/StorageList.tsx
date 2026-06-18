import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, PackageOpen } from 'lucide-react';
import { format } from 'date-fns';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { StorageStatusBadge } from '../../components/common/Badge';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import api from '../../api/axios';
import { ContainerStorage } from '../../types';

export default function StorageList() {
  const { canAddOperational, canEditOperational, canDeleteOperational } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<ContainerStorage | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const qc = useQueryClient();

  const list = useList<ContainerStorage>({ endpoint: '/storage', queryKey: 'storage' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'storage', endpoint: '/storage' });

  const releaseMutation = useMutation({
    mutationFn: (id: string) => api.put(`/storage/${id}/release`).then((r) => r.data),
    onSuccess: () => { toast.success('Container berhasil di-release'); qc.invalidateQueries({ queryKey: ['storage'] }); },
    onError: () => toast.error('Gagal me-release container'),
  });

  const { data: containers } = useQuery({ queryKey: ['containers-all'], queryFn: () => api.get('/containers', { params: { limit: 200 } }).then((r) => r.data.data) });
  const { data: locations } = useQuery({ queryKey: ['locations-all'], queryFn: () => api.get('/locations', { params: { limit: 100 } }).then((r) => r.data.data) });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<ContainerStorage, 'id' | 'createdAt'>>();

  const openAdd = () => { setEditItem(null); reset({ startDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"), status: 'ACTIVE' }); setModalOpen(true); };
  const openEdit = (item: ContainerStorage) => {
    if (!canEditOperational) return;
    setEditItem(item); reset({ ...item, startDate: format(new Date(item.startDate), "yyyy-MM-dd'T'HH:mm") }); setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<ContainerStorage, 'id' | 'createdAt'>) => {
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: data as Record<string, unknown> });
    else await createMutation.mutateAsync(data as Record<string, unknown>);
    closeModal();
  };

  const getDuration = (start: string, end?: string) => {
    const s = new Date(start);
    const e = end ? new Date(end) : new Date();
    const days = Math.ceil(Math.abs(e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
    return `${days} hari`;
  };

  const columns = [
    { key: 'container', label: 'Container', render: (r: ContainerStorage) => <span className="font-mono font-semibold">{r.container?.containerNumber}</span> },
    { key: 'location', label: 'Lokasi', render: (r: ContainerStorage) => r.location?.name || '-' },
    { key: 'position', label: 'Posisi', render: (r: ContainerStorage) => [r.bayNumber, r.rowNumber, r.tierNumber].filter(Boolean).join('-') || '-' },
    { key: 'startDate', label: 'Masuk', render: (r: ContainerStorage) => format(new Date(r.startDate), 'dd/MM/yyyy') },
    { key: 'duration', label: 'Durasi', render: (r: ContainerStorage) => getDuration(r.startDate, r.endDate) },
    { key: 'status', label: 'Status', render: (r: ContainerStorage) => <StorageStatusBadge status={r.status} /> },
    { key: 'actions', label: '', render: (r: ContainerStorage) => (
      <div className="flex items-center gap-1 justify-end">
        {r.status === 'ACTIVE' && canEditOperational && (
          <button onClick={(e) => { e.stopPropagation(); releaseMutation.mutate(r.id); }} className="p-1.5 hover:bg-green-100 rounded-lg text-green-600" title="Release"><PackageOpen size={14} /></button>
        )}
        {canEditOperational && (
          <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600"><Pencil size={14} /></button>
        )}
        {canDeleteOperational && (
          <button onClick={(e) => { e.stopPropagation(); setDeleteId(r.id); }} className="p-1.5 hover:bg-red-100 rounded-lg text-red-500"><Trash2 size={14} /></button>
        )}
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Penyimpanan Container" subtitle="Kelola container yang sedang disimpan di lokasi" onAdd={canAddOperational ? openAdd : undefined} addLabel="Tambah Penyimpanan" search={list.search} onSearch={list.setSearch} onRefresh={() => list.refetch()}
        extra={
          <select className="select w-auto text-sm" onChange={(e) => list.setFilter('status', e.target.value)} defaultValue="">
            <option value="">Semua Status</option>
            <option value="ACTIVE">Aktif</option>
            <option value="RELEASED">Released</option>
          </select>
        }
      />
      <div className="card p-0 overflow-hidden">
        <DataTable columns={columns} data={list.data} loading={list.isLoading} keyExtractor={(r) => r.id} onRowClick={canEditOperational ? openEdit : undefined} emptyMessage="Belum ada data penyimpanan" meta={list.meta} onPageChange={list.setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Penyimpanan' : 'Tambah Penyimpanan'} size="lg">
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
              <label className="label">Lokasi Penyimpanan *</label>
              <select {...register('locationId', { required: 'Wajib diisi' })} className="select">
                <option value="">-- Pilih Lokasi --</option>
                {(locations || []).map((l: { id: string; name: string; code: string }) => <option key={l.id} value={l.id}>{l.code} - {l.name}</option>)}
              </select>
              {errors.locationId && <p className="text-red-500 text-xs mt-1">{errors.locationId.message}</p>}
            </div>
            <div>
              <label className="label">Tanggal Masuk *</label>
              <input {...register('startDate', { required: 'Wajib diisi' })} type="datetime-local" className="input" />
              {errors.startDate && <p className="text-red-500 text-xs mt-1">{errors.startDate.message}</p>}
            </div>
            <div>
              <label className="label">Tanggal Keluar</label>
              <input {...register('endDate')} type="datetime-local" className="input" />
            </div>
            <div>
              <label className="label">Bay</label>
              <input {...register('bayNumber')} className="input" placeholder="A1" />
            </div>
            <div>
              <label className="label">Row</label>
              <input {...register('rowNumber')} className="input" placeholder="01" />
            </div>
            <div>
              <label className="label">Tier</label>
              <input {...register('tierNumber')} className="input" placeholder="1" />
            </div>
            <div>
              <label className="label">Catatan</label>
              <input {...register('notes')} className="input" placeholder="Catatan..." />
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

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Konfirmasi Hapus" size="sm">
        <p className="text-gray-600 mb-6">Yakin ingin menghapus data penyimpanan ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }} disabled={deleteMutation.isPending} className="btn-danger">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
