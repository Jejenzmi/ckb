import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { ContainerStatusBadge, ContainerConditionBadge } from '../../components/common/Badge';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import api from '../../api/axios';
import { Container, ContainerSize, ContainerType, ContainerCondition, ContainerStatus, CONTAINER_SIZE_LABELS, CONTAINER_TYPE_LABELS } from '../../types';

const SIZES: ContainerSize[] = ['TWENTY_FT', 'FORTY_FT', 'FORTY_HC', 'FORTY_FIVE_FT', 'TEN_FT'];
const TYPES: ContainerType[] = ['DRY', 'REEFER', 'OPEN_TOP', 'FLAT_RACK', 'TANK', 'BULK', 'SPECIAL'];
const CONDITIONS: ContainerCondition[] = ['GOOD', 'DAMAGED', 'UNDER_REPAIR', 'SCRAP'];
const STATUSES: ContainerStatus[] = ['AVAILABLE', 'IN_USE', 'IN_STORAGE', 'IN_TRANSIT', 'UNDER_MAINTENANCE'];

export default function ContainerList() {
  const { canAddMaster, canEditMaster, canDeleteMaster } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Container | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const list = useList<Container>({ endpoint: '/containers', queryKey: 'containers' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'containers', endpoint: '/containers' });

  const { data: shippingLines } = useQuery({ queryKey: ['shipping-lines-all'], queryFn: () => api.get('/shipping-lines', { params: { limit: 100 } }).then((r) => r.data.data) });
  const { data: vendors } = useQuery({ queryKey: ['vendors-all'], queryFn: () => api.get('/vendors', { params: { limit: 100 } }).then((r) => r.data.data) });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Container, 'id' | 'createdAt' | 'updatedAt'>>();

  const openAdd = () => { setEditItem(null); reset({ size: 'TWENTY_FT', type: 'DRY', condition: 'GOOD', status: 'AVAILABLE' }); setModalOpen(true); };
  const openEdit = (item: Container) => {
    if (!canEditMaster) return;
    setEditItem(item); reset(item); setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<Container, 'id' | 'createdAt' | 'updatedAt'>) => {
    const payload = { ...data, shippingLineId: data.shippingLineId || null, vendorId: data.vendorId || null };
    if (editItem) {
      await updateMutation.mutateAsync({ id: editItem.id, data: payload as Record<string, unknown> });
    } else {
      await createMutation.mutateAsync(payload as Record<string, unknown>);
    }
    closeModal();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteMutation.mutateAsync(deleteId);
    setDeleteId(null);
  };

  const columns = [
    { key: 'containerNumber', label: 'No. Container', render: (r: Container) => <span className="font-mono font-semibold text-ckb-dark">{r.containerNumber}</span> },
    { key: 'size', label: 'Ukuran', render: (r: Container) => <span className="font-medium">{CONTAINER_SIZE_LABELS[r.size]}</span> },
    { key: 'type', label: 'Tipe', render: (r: Container) => CONTAINER_TYPE_LABELS[r.type] },
    { key: 'condition', label: 'Kondisi', render: (r: Container) => <ContainerConditionBadge condition={r.condition} /> },
    { key: 'status', label: 'Status', render: (r: Container) => <ContainerStatusBadge status={r.status} /> },
    { key: 'shippingLine', label: 'Shipping Line', render: (r: Container) => r.shippingLine?.code || '-' },
    ...(canEditMaster || canDeleteMaster ? [{
      key: 'actions', label: '', render: (r: Container) => (
        <div className="flex items-center gap-1 justify-end">
          {canEditMaster && (
            <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors"><Pencil size={14} /></button>
          )}
          {canDeleteMaster && (
            <button onClick={(e) => { e.stopPropagation(); setDeleteId(r.id); }} className="p-1.5 hover:bg-red-100 rounded-lg text-red-500 transition-colors"><Trash2 size={14} /></button>
          )}
        </div>
      ),
    }] : []),
  ];

  return (
    <div>
      <PageHeader
        title="Master Container"
        subtitle="Kelola data master container"
        onAdd={canAddMaster ? openAdd : undefined}
        addLabel="Tambah Container"
        search={list.search}
        onSearch={list.setSearch}
        onRefresh={() => list.refetch()}
        extra={
          <select className="select w-auto text-sm" onChange={(e) => list.setFilter('status', e.target.value)} defaultValue="">
            <option value="">Semua Status</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        }
      />

      <div className="card p-0 overflow-hidden">
        <DataTable
          columns={columns}
          data={list.data}
          loading={list.isLoading}
          keyExtractor={(r) => r.id}
          onRowClick={canEditMaster ? openEdit : undefined}
          emptyMessage="Belum ada data container"
          meta={list.meta}
          onPageChange={list.setPage}
        />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Container' : 'Tambah Container'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Nomor Container *</label>
              <input {...register('containerNumber', { required: 'Wajib diisi' })} className="input font-mono" placeholder="MAEU1234567" />
              {errors.containerNumber && <p className="text-red-500 text-xs mt-1">{errors.containerNumber.message}</p>}
            </div>
            <div>
              <label className="label">Ukuran *</label>
              <select {...register('size', { required: true })} className="select">
                {SIZES.map((s) => <option key={s} value={s}>{CONTAINER_SIZE_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tipe *</label>
              <select {...register('type', { required: true })} className="select">
                {TYPES.map((t) => <option key={t} value={t}>{CONTAINER_TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Kondisi</label>
              <select {...register('condition')} className="select">
                {CONDITIONS.map((c) => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select {...register('status')} className="select">
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Shipping Line</label>
              <select {...register('shippingLineId')} className="select">
                <option value="">-- Pilih Shipping Line --</option>
                {(shippingLines || []).map((sl: { id: string; name: string; code: string }) => <option key={sl.id} value={sl.id}>{sl.code} - {sl.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Vendor</label>
              <select {...register('vendorId')} className="select">
                <option value="">-- Pilih Vendor --</option>
                {(vendors || []).map((v: { id: string; name: string; code: string }) => <option key={v.id} value={v.id}>{v.code} - {v.name}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Catatan</label>
              <textarea {...register('notes')} className="input resize-none" rows={2} placeholder="Catatan tambahan..." />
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
        <p className="text-gray-600 mb-6">Apakah Anda yakin ingin menghapus container ini? Tindakan ini tidak dapat dibatalkan.</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={handleDelete} disabled={deleteMutation.isPending} className="btn-danger">
            {deleteMutation.isPending ? 'Menghapus...' : 'Hapus'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
