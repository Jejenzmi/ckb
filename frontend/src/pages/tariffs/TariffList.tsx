import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import api from '../../api/axios';
import { Tariff, ContainerSize, ContainerType, CONTAINER_SIZE_LABELS, CONTAINER_TYPE_LABELS } from '../../types';

const SIZES: ContainerSize[] = ['TWENTY_FT', 'FORTY_FT', 'FORTY_HC', 'FORTY_FIVE_FT', 'TEN_FT'];
const TYPES: ContainerType[] = ['DRY', 'REEFER', 'OPEN_TOP', 'FLAT_RACK', 'TANK', 'BULK', 'SPECIAL'];

export default function TariffList() {
  const { canAddMaster, canEditMaster, canDeleteMaster } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Tariff | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const list = useList<Tariff>({ endpoint: '/tariffs', queryKey: 'tariffs' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'tariffs', endpoint: '/tariffs' });

  const { data: routes } = useQuery({ queryKey: ['routes-all'], queryFn: () => api.get('/routes', { params: { limit: 100 } }).then((r) => r.data.data) });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Tariff, 'id' | 'createdAt'>>();

  const openAdd = () => { setEditItem(null); reset({ containerSize: 'TWENTY_FT', currency: 'IDR', isActive: true, validFrom: format(new Date(), 'yyyy-MM-dd') }); setModalOpen(true); };
  const openEdit = (item: Tariff) => {
    if (!canEditMaster) return;
    setEditItem(item);
    reset({ ...item, validFrom: format(new Date(item.validFrom), 'yyyy-MM-dd'), validTo: item.validTo ? format(new Date(item.validTo), 'yyyy-MM-dd') : undefined });
    setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<Tariff, 'id' | 'createdAt'>) => {
    const payload = { ...data, routeId: data.routeId || null, containerType: data.containerType || null, validTo: data.validTo || null };
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: payload as Record<string, unknown> });
    else await createMutation.mutateAsync(payload as Record<string, unknown>);
    closeModal();
  };

  const formatCurrency = (amount: number, currency: string) => {
    if (currency === 'USD') return `$${Number(amount).toLocaleString('en-US')}`;
    return `Rp ${Number(amount).toLocaleString('id-ID')}`;
  };

  const columns = [
    { key: 'name', label: 'Nama Tarif', render: (r: Tariff) => <span className="font-medium">{r.name}</span> },
    { key: 'route', label: 'Route', render: (r: Tariff) => r.route ? `${r.route.origin?.name} → ${r.route.destination?.name}` : '-' },
    { key: 'containerSize', label: 'Ukuran', render: (r: Tariff) => CONTAINER_SIZE_LABELS[r.containerSize] },
    { key: 'containerType', label: 'Tipe', render: (r: Tariff) => r.containerType ? CONTAINER_TYPE_LABELS[r.containerType] : 'Semua' },
    { key: 'price', label: 'Harga', render: (r: Tariff) => <span className="font-semibold text-ckb-teal">{formatCurrency(r.price, r.currency)}</span> },
    { key: 'validFrom', label: 'Berlaku', render: (r: Tariff) => `${format(new Date(r.validFrom), 'dd/MM/yy')}${r.validTo ? ` - ${format(new Date(r.validTo), 'dd/MM/yy')}` : ' (Ongoing)'}` },
    { key: 'isActive', label: 'Status', render: (r: Tariff) => <span className={`badge ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{r.isActive ? 'Aktif' : 'Nonaktif'}</span> },
    ...(canEditMaster || canDeleteMaster ? [{
      key: 'actions', label: '', render: (r: Tariff) => (
        <div className="flex items-center gap-1 justify-end">
          {canEditMaster && (
            <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600"><Pencil size={14} /></button>
          )}
          {canDeleteMaster && (
            <button onClick={(e) => { e.stopPropagation(); setDeleteId(r.id); }} className="p-1.5 hover:bg-red-100 rounded-lg text-red-500"><Trash2 size={14} /></button>
          )}
        </div>
      ),
    }] : []),
  ];

  return (
    <div>
      <PageHeader title="Tarif Container" subtitle="Kelola tarif pengiriman dan penyimpanan container" onAdd={canAddMaster ? openAdd : undefined} addLabel="Tambah Tarif" search={list.search} onSearch={list.setSearch} onRefresh={() => list.refetch()} />
      <div className="card p-0 overflow-hidden">
        <DataTable columns={columns} data={list.data} loading={list.isLoading} keyExtractor={(r) => r.id} onRowClick={canEditMaster ? openEdit : undefined} emptyMessage="Belum ada data tarif" meta={list.meta} onPageChange={list.setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Tarif' : 'Tambah Tarif'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Nama Tarif *</label>
              <input {...register('name', { required: 'Wajib diisi' })} className="input" placeholder="Tarif 20ft Jakarta-Surabaya" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div className="col-span-2">
              <label className="label">Route</label>
              <select {...register('routeId')} className="select">
                <option value="">-- Semua Route --</option>
                {(routes || []).map((r: { id: string; code: string; name: string }) => <option key={r.id} value={r.id}>{r.code} - {r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Ukuran Container *</label>
              <select {...register('containerSize', { required: true })} className="select">
                {SIZES.map((s) => <option key={s} value={s}>{CONTAINER_SIZE_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Tipe Container</label>
              <select {...register('containerType')} className="select">
                <option value="">-- Semua Tipe --</option>
                {TYPES.map((t) => <option key={t} value={t}>{CONTAINER_TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Harga *</label>
              <input {...register('price', { required: 'Wajib diisi', valueAsNumber: true })} type="number" className="input" placeholder="5000000" />
              {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <label className="label">Mata Uang</label>
              <select {...register('currency')} className="select">
                <option value="IDR">IDR (Rupiah)</option>
                <option value="USD">USD (Dollar)</option>
              </select>
            </div>
            <div>
              <label className="label">Berlaku Mulai *</label>
              <input {...register('validFrom', { required: 'Wajib diisi' })} type="date" className="input" />
              {errors.validFrom && <p className="text-red-500 text-xs mt-1">{errors.validFrom.message}</p>}
            </div>
            <div>
              <label className="label">Berlaku Sampai</label>
              <input {...register('validTo')} type="date" className="input" />
            </div>
            <div className="col-span-2">
              <label className="label">Deskripsi</label>
              <textarea {...register('description')} className="input resize-none" rows={2} placeholder="Keterangan tarif..." />
            </div>
            <div className="flex items-center gap-2">
              <input {...register('isActive')} type="checkbox" id="tariffActive" className="w-4 h-4 accent-ckb-teal" defaultChecked />
              <label htmlFor="tariffActive" className="text-sm text-gray-700">Tarif Aktif</label>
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
        <p className="text-gray-600 mb-6">Yakin ingin menghapus tarif ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }} disabled={deleteMutation.isPending} className="btn-danger">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
