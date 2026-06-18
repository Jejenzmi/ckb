import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { MovementTypeBadge } from '../../components/common/Badge';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import api from '../../api/axios';
import { ContainerMovement } from '../../types';

export default function MovementList() {
  const { canAddOperational, canEditOperational, canDeleteOperational } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<ContainerMovement | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const list = useList<ContainerMovement>({ endpoint: '/movements', queryKey: 'movements' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'movements', endpoint: '/movements' });

  const { data: containers } = useQuery({ queryKey: ['containers-all'], queryFn: () => api.get('/containers', { params: { limit: 200 } }).then((r) => r.data.data) });
  const { data: locations } = useQuery({ queryKey: ['locations-all'], queryFn: () => api.get('/locations', { params: { limit: 100 } }).then((r) => r.data.data) });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<ContainerMovement, 'id' | 'movementCode' | 'createdAt'>>();

  const openAdd = () => {
    setEditItem(null);
    reset({ type: 'IN', movementDate: format(new Date(), "yyyy-MM-dd'T'HH:mm") });
    setModalOpen(true);
  };
  const openEdit = (item: ContainerMovement) => {
    if (!canEditOperational) return;
    setEditItem(item);
    reset({ ...item, movementDate: format(new Date(item.movementDate), "yyyy-MM-dd'T'HH:mm") });
    setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<ContainerMovement, 'id' | 'movementCode' | 'createdAt'>) => {
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: data as Record<string, unknown> });
    else await createMutation.mutateAsync(data as Record<string, unknown>);
    closeModal();
  };

  const columns = [
    { key: 'movementCode', label: 'Kode', render: (r: ContainerMovement) => <span className="font-mono text-xs text-gray-500">{r.movementCode?.split('-').slice(0, 2).join('-')}</span> },
    { key: 'container', label: 'Container', render: (r: ContainerMovement) => <span className="font-semibold font-mono">{r.container?.containerNumber}</span> },
    { key: 'type', label: 'Tipe', render: (r: ContainerMovement) => <MovementTypeBadge type={r.type} /> },
    { key: 'location', label: 'Lokasi', render: (r: ContainerMovement) => r.location?.name || '-' },
    { key: 'movementDate', label: 'Tanggal', render: (r: ContainerMovement) => format(new Date(r.movementDate), 'dd/MM/yyyy HH:mm') },
    { key: 'truckPlate', label: 'Nopol', render: (r: ContainerMovement) => r.truckPlate || '-' },
    { key: 'sealNumber', label: 'Segel', render: (r: ContainerMovement) => r.sealNumber || '-' },
    ...(canEditOperational || canDeleteOperational ? [{
      key: 'actions', label: '', render: (r: ContainerMovement) => (
        <div className="flex items-center gap-1 justify-end">
          {canEditOperational && (
            <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600"><Pencil size={14} /></button>
          )}
          {canDeleteOperational && (
            <button onClick={(e) => { e.stopPropagation(); setDeleteId(r.id); }} className="p-1.5 hover:bg-red-100 rounded-lg text-red-500"><Trash2 size={14} /></button>
          )}
        </div>
      ),
    }] : []),
  ];

  return (
    <div>
      <PageHeader
        title="Container In/Out"
        subtitle="Kelola pergerakan container masuk dan keluar"
        onAdd={canAddOperational ? openAdd : undefined}
        addLabel="Catat Pergerakan"
        search={list.search}
        onSearch={list.setSearch}
        onRefresh={() => list.refetch()}
        extra={
          <select className="select w-auto text-sm" onChange={(e) => list.setFilter('type', e.target.value)} defaultValue="">
            <option value="">Semua</option>
            <option value="IN">Masuk (IN)</option>
            <option value="OUT">Keluar (OUT)</option>
          </select>
        }
      />
      <div className="card p-0 overflow-hidden">
        <DataTable columns={columns} data={list.data} loading={list.isLoading} keyExtractor={(r) => r.id} onRowClick={canEditOperational ? openEdit : undefined} emptyMessage="Belum ada data pergerakan" meta={list.meta} onPageChange={list.setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Pergerakan' : 'Catat Pergerakan Container'} size="lg">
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
            <div>
              <label className="label">Lokasi *</label>
              <select {...register('locationId', { required: 'Wajib diisi' })} className="select">
                <option value="">-- Pilih Lokasi --</option>
                {(locations || []).map((l: { id: string; name: string; code: string }) => <option key={l.id} value={l.id}>{l.code} - {l.name}</option>)}
              </select>
              {errors.locationId && <p className="text-red-500 text-xs mt-1">{errors.locationId.message}</p>}
            </div>
            <div>
              <label className="label">Tipe Pergerakan *</label>
              <select {...register('type', { required: true })} className="select">
                <option value="IN">IN (Masuk)</option>
                <option value="OUT">OUT (Keluar)</option>
              </select>
            </div>
            <div>
              <label className="label">Tanggal & Waktu *</label>
              <input {...register('movementDate', { required: 'Wajib diisi' })} type="datetime-local" className="input" />
              {errors.movementDate && <p className="text-red-500 text-xs mt-1">{errors.movementDate.message}</p>}
            </div>
            <div>
              <label className="label">No. Polisi Truk</label>
              <input {...register('truckPlate')} className="input uppercase" placeholder="B 1234 XYZ" />
            </div>
            <div>
              <label className="label">Nama Driver</label>
              <input {...register('driverName')} className="input" placeholder="Nama driver" />
            </div>
            <div>
              <label className="label">No. Segel</label>
              <input {...register('sealNumber')} className="input" placeholder="SEAL001" />
            </div>
            <div>
              <label className="label">No. Booking</label>
              <input {...register('bookingNumber')} className="input" placeholder="BKG-001" />
            </div>
            <div>
              <label className="label">No. BL</label>
              <input {...register('blNumber')} className="input" placeholder="BL-001" />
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
        <p className="text-gray-600 mb-6">Yakin ingin menghapus data pergerakan ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }} disabled={deleteMutation.isPending} className="btn-danger">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
