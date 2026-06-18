import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { LocationTypeBadge } from '../../components/common/Badge';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import { Location, LocationType, LOCATION_TYPE_LABELS } from '../../types';

const TYPES: LocationType[] = ['PORT', 'DEPOT', 'YARD', 'WAREHOUSE', 'CUSTOMER', 'OTHER'];

export default function LocationList() {
  const { canAddMaster, canEditMaster, canDeleteMaster } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Location | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const list = useList<Location>({ endpoint: '/locations', queryKey: 'locations' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'locations', endpoint: '/locations' });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Location, 'id' | 'createdAt'>>();

  const openAdd = () => { setEditItem(null); reset({ type: 'PORT', country: 'Indonesia', isActive: true }); setModalOpen(true); };
  const openEdit = (item: Location) => {
    if (!canEditMaster) return;
    setEditItem(item); reset(item); setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<Location, 'id' | 'createdAt'>) => {
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: data as Record<string, unknown> });
    else await createMutation.mutateAsync(data as Record<string, unknown>);
    closeModal();
  };

  const columns = [
    { key: 'code', label: 'Kode', render: (r: Location) => <span className="font-mono font-semibold text-ckb-dark">{r.code}</span> },
    { key: 'name', label: 'Nama Lokasi', render: (r: Location) => <span className="font-medium">{r.name}</span> },
    { key: 'type', label: 'Tipe', render: (r: Location) => <LocationTypeBadge type={r.type} /> },
    { key: 'city', label: 'Kota', render: (r: Location) => r.city },
    { key: 'province', label: 'Provinsi', render: (r: Location) => r.province || '-' },
    { key: 'isActive', label: 'Status', render: (r: Location) => <span className={`badge ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{r.isActive ? 'Aktif' : 'Nonaktif'}</span> },
    ...(canEditMaster || canDeleteMaster ? [{
      key: 'actions', label: '', render: (r: Location) => (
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
      <PageHeader title="Master Lokasi" subtitle="Kelola data lokasi (pelabuhan, depo, yard, dll)" onAdd={canAddMaster ? openAdd : undefined} addLabel="Tambah Lokasi" search={list.search} onSearch={list.setSearch} onRefresh={() => list.refetch()} />
      <div className="card p-0 overflow-hidden">
        <DataTable columns={columns} data={list.data} loading={list.isLoading} keyExtractor={(r) => r.id} onRowClick={canEditMaster ? openEdit : undefined} emptyMessage="Belum ada data lokasi" meta={list.meta} onPageChange={list.setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Lokasi' : 'Tambah Lokasi'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Kode Lokasi *</label>
              <input {...register('code', { required: 'Wajib diisi' })} className="input uppercase" placeholder="TPRIOK" />
              {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code.message}</p>}
            </div>
            <div>
              <label className="label">Tipe *</label>
              <select {...register('type', { required: true })} className="select">
                {TYPES.map((t) => <option key={t} value={t}>{LOCATION_TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Nama Lokasi *</label>
              <input {...register('name', { required: 'Wajib diisi' })} className="input" placeholder="Pelabuhan Tanjung Priok" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Kota *</label>
              <input {...register('city', { required: 'Wajib diisi' })} className="input" placeholder="Jakarta Utara" />
              {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
            </div>
            <div>
              <label className="label">Provinsi</label>
              <input {...register('province')} className="input" placeholder="DKI Jakarta" />
            </div>
            <div className="col-span-2">
              <label className="label">Alamat</label>
              <input {...register('address')} className="input" placeholder="Jl. Yos Sudarso No. 1" />
            </div>
            <div>
              <label className="label">Telepon</label>
              <input {...register('phone')} className="input" placeholder="+62 21 ..." />
            </div>
            <div className="flex items-center gap-2 mt-6">
              <input {...register('isActive')} type="checkbox" id="isActive" className="w-4 h-4 accent-ckb-teal" defaultChecked />
              <label htmlFor="isActive" className="text-sm text-gray-700">Lokasi Aktif</label>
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
        <p className="text-gray-600 mb-6">Yakin ingin menghapus lokasi ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }} disabled={deleteMutation.isPending} className="btn-danger">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
