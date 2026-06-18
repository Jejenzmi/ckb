import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import { ShippingLine } from '../../types';

export default function ShippingLineList() {
  const { canAddMaster, canEditMaster, canDeleteMaster } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<ShippingLine | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const list = useList<ShippingLine>({ endpoint: '/shipping-lines', queryKey: 'shipping-lines' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'shipping-lines', endpoint: '/shipping-lines' });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<ShippingLine, 'id' | 'createdAt'>>();

  const openAdd = () => { setEditItem(null); reset({ isActive: true }); setModalOpen(true); };
  const openEdit = (item: ShippingLine) => {
    if (!canEditMaster) return;
    setEditItem(item); reset(item); setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<ShippingLine, 'id' | 'createdAt'>) => {
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: data as Record<string, unknown> });
    else await createMutation.mutateAsync(data as Record<string, unknown>);
    closeModal();
  };

  const columns = [
    { key: 'code', label: 'Kode', render: (r: ShippingLine) => <span className="font-mono font-bold text-ckb-dark">{r.code}</span> },
    { key: 'name', label: 'Nama Shipping Line', render: (r: ShippingLine) => <span className="font-medium">{r.name}</span> },
    { key: 'scac', label: 'SCAC', render: (r: ShippingLine) => <span className="font-mono">{r.scac || '-'}</span> },
    { key: 'city', label: 'Kota', render: (r: ShippingLine) => r.city || '-' },
    { key: 'phone', label: 'Telepon', render: (r: ShippingLine) => r.phone || '-' },
    { key: 'email', label: 'Email', render: (r: ShippingLine) => r.email || '-' },
    { key: 'isActive', label: 'Status', render: (r: ShippingLine) => <span className={`badge ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{r.isActive ? 'Aktif' : 'Nonaktif'}</span> },
    ...(canEditMaster || canDeleteMaster ? [{
      key: 'actions', label: '', render: (r: ShippingLine) => (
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
      <PageHeader title="Master Shipping Line" subtitle="Kelola data perusahaan pelayaran" onAdd={canAddMaster ? openAdd : undefined} addLabel="Tambah Shipping Line" search={list.search} onSearch={list.setSearch} onRefresh={() => list.refetch()} />
      <div className="card p-0 overflow-hidden">
        <DataTable columns={columns} data={list.data} loading={list.isLoading} keyExtractor={(r) => r.id} onRowClick={canEditMaster ? openEdit : undefined} emptyMessage="Belum ada data shipping line" meta={list.meta} onPageChange={list.setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Shipping Line' : 'Tambah Shipping Line'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Kode *</label>
              <input {...register('code', { required: 'Wajib diisi' })} className="input uppercase" placeholder="MAEU" />
              {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code.message}</p>}
            </div>
            <div>
              <label className="label">SCAC Code</label>
              <input {...register('scac')} className="input uppercase" placeholder="MAEU" />
            </div>
            <div className="col-span-2">
              <label className="label">Nama Shipping Line *</label>
              <input {...register('name', { required: 'Wajib diisi' })} className="input" placeholder="Maersk Line" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Kota</label>
              <input {...register('city')} className="input" placeholder="Jakarta" />
            </div>
            <div>
              <label className="label">Telepon</label>
              <input {...register('phone')} className="input" placeholder="+62 21 ..." />
            </div>
            <div>
              <label className="label">Email</label>
              <input {...register('email')} type="email" className="input" placeholder="info@shippingline.com" />
            </div>
            <div>
              <label className="label">Website</label>
              <input {...register('website')} className="input" placeholder="https://www.maersk.com" />
            </div>
            <div className="col-span-2">
              <label className="label">Alamat</label>
              <input {...register('address')} className="input" placeholder="Jl. ..." />
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <input {...register('isActive')} type="checkbox" id="slActive" className="w-4 h-4 accent-ckb-teal" defaultChecked />
              <label htmlFor="slActive" className="text-sm text-gray-700">Shipping Line Aktif</label>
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
        <p className="text-gray-600 mb-6">Yakin ingin menghapus shipping line ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }} disabled={deleteMutation.isPending} className="btn-danger">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
