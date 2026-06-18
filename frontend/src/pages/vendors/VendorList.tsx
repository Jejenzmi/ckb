import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { VendorTypeBadge } from '../../components/common/Badge';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import { Vendor, VendorType, VENDOR_TYPE_LABELS } from '../../types';

const TYPES: VendorType[] = ['TRUCKING', 'DEPOT', 'SHIPPING', 'CUSTOMS', 'INSURANCE', 'OTHER'];

export default function VendorList() {
  const { canAddMaster, canEditMaster, canDeleteMaster } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Vendor | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const list = useList<Vendor>({ endpoint: '/vendors', queryKey: 'vendors' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'vendors', endpoint: '/vendors' });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Vendor, 'id' | 'createdAt'>>();

  const openAdd = () => { setEditItem(null); reset({ type: 'TRUCKING', isActive: true }); setModalOpen(true); };
  const openEdit = (item: Vendor) => {
    if (!canEditMaster) return;
    setEditItem(item); reset(item); setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<Vendor, 'id' | 'createdAt'>) => {
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: data as Record<string, unknown> });
    else await createMutation.mutateAsync(data as Record<string, unknown>);
    closeModal();
  };

  const columns = [
    { key: 'code', label: 'Kode', render: (r: Vendor) => <span className="font-mono font-semibold text-ckb-dark">{r.code}</span> },
    { key: 'name', label: 'Nama Vendor', render: (r: Vendor) => <span className="font-medium">{r.name}</span> },
    { key: 'type', label: 'Tipe', render: (r: Vendor) => <VendorTypeBadge type={r.type} /> },
    { key: 'city', label: 'Kota', render: (r: Vendor) => r.city || '-' },
    { key: 'phone', label: 'Telepon', render: (r: Vendor) => r.phone || '-' },
    { key: 'email', label: 'Email', render: (r: Vendor) => r.email || '-' },
    { key: 'pic', label: 'PIC', render: (r: Vendor) => r.pic || '-' },
    { key: 'isActive', label: 'Status', render: (r: Vendor) => <span className={`badge ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{r.isActive ? 'Aktif' : 'Nonaktif'}</span> },
    ...(canEditMaster || canDeleteMaster ? [{
      key: 'actions', label: '', render: (r: Vendor) => (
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
      <PageHeader title="Vendor" subtitle="Kelola data vendor (trucking, depot, dll)" onAdd={canAddMaster ? openAdd : undefined} addLabel="Tambah Vendor" search={list.search} onSearch={list.setSearch} onRefresh={() => list.refetch()} />
      <div className="card p-0 overflow-hidden">
        <DataTable columns={columns} data={list.data} loading={list.isLoading} keyExtractor={(r) => r.id} onRowClick={canEditMaster ? openEdit : undefined} emptyMessage="Belum ada data vendor" meta={list.meta} onPageChange={list.setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Vendor' : 'Tambah Vendor'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Kode Vendor *</label>
              <input {...register('code', { required: 'Wajib diisi' })} className="input uppercase" placeholder="ADL" />
              {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code.message}</p>}
            </div>
            <div>
              <label className="label">Tipe *</label>
              <select {...register('type', { required: true })} className="select">
                {TYPES.map((t) => <option key={t} value={t}>{VENDOR_TYPE_LABELS[t]}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Nama Vendor *</label>
              <input {...register('name', { required: 'Wajib diisi' })} className="input" placeholder="PT Adi Logistics" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Kota</label>
              <input {...register('city')} className="input" placeholder="Jakarta" />
            </div>
            <div>
              <label className="label">Provinsi</label>
              <input {...register('province')} className="input" placeholder="DKI Jakarta" />
            </div>
            <div className="col-span-2">
              <label className="label">Alamat</label>
              <input {...register('address')} className="input" placeholder="Jl. ..." />
            </div>
            <div>
              <label className="label">Telepon</label>
              <input {...register('phone')} className="input" placeholder="+62 21 ..." />
            </div>
            <div>
              <label className="label">Email</label>
              <input {...register('email')} type="email" className="input" placeholder="info@vendor.com" />
            </div>
            <div>
              <label className="label">NPWP</label>
              <input {...register('npwp')} className="input" placeholder="00.000.000.0-000.000" />
            </div>
            <div>
              <label className="label">PIC (Person in Charge)</label>
              <input {...register('pic')} className="input" placeholder="Nama PIC" />
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <input {...register('isActive')} type="checkbox" id="vendorActive" className="w-4 h-4 accent-ckb-teal" defaultChecked />
              <label htmlFor="vendorActive" className="text-sm text-gray-700">Vendor Aktif</label>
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
        <p className="text-gray-600 mb-6">Yakin ingin menghapus vendor ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }} disabled={deleteMutation.isPending} className="btn-danger">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
