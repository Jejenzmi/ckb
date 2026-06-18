import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { useList, useCrud } from '../../hooks/useApi';
import { usePermissions } from '../../hooks/usePermissions';
import api from '../../api/axios';
import { Route } from '../../types';

export default function RouteList() {
  const { canAddMaster, canEditMaster, canDeleteMaster } = usePermissions();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Route | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const list = useList<Route>({ endpoint: '/routes', queryKey: 'routes' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'routes', endpoint: '/routes' });

  const { data: locations } = useQuery({ queryKey: ['locations-all'], queryFn: () => api.get('/locations', { params: { limit: 100 } }).then((r) => r.data.data) });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Route, 'id' | 'createdAt'>>();

  const openAdd = () => { setEditItem(null); reset({ isActive: true }); setModalOpen(true); };
  const openEdit = (item: Route) => {
    if (!canEditMaster) return;
    setEditItem(item); reset(item); setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: Omit<Route, 'id' | 'createdAt'>) => {
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: data as Record<string, unknown> });
    else await createMutation.mutateAsync(data as Record<string, unknown>);
    closeModal();
  };

  const columns = [
    { key: 'code', label: 'Kode', render: (r: Route) => <span className="font-mono font-semibold text-ckb-dark">{r.code}</span> },
    { key: 'name', label: 'Nama Route', render: (r: Route) => <span className="font-medium">{r.name}</span> },
    { key: 'origin', label: 'Asal', render: (r: Route) => r.origin ? `${r.origin.code} - ${r.origin.city}` : '-' },
    { key: 'destination', label: 'Tujuan', render: (r: Route) => r.destination ? `${r.destination.code} - ${r.destination.city}` : '-' },
    { key: 'distance', label: 'Jarak (km)', render: (r: Route) => r.distance ? `${r.distance.toLocaleString()} km` : '-' },
    { key: 'estimatedDays', label: 'Est. Hari', render: (r: Route) => r.estimatedDays ? `${r.estimatedDays} hari` : '-' },
    { key: 'isActive', label: 'Status', render: (r: Route) => <span className={`badge ${r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{r.isActive ? 'Aktif' : 'Nonaktif'}</span> },
    ...(canEditMaster || canDeleteMaster ? [{
      key: 'actions', label: '', render: (r: Route) => (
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
      <PageHeader title="Route Container" subtitle="Kelola rute pengiriman container" onAdd={canAddMaster ? openAdd : undefined} addLabel="Tambah Route" search={list.search} onSearch={list.setSearch} onRefresh={() => list.refetch()} />
      <div className="card p-0 overflow-hidden">
        <DataTable columns={columns} data={list.data} loading={list.isLoading} keyExtractor={(r) => r.id} onRowClick={canEditMaster ? openEdit : undefined} emptyMessage="Belum ada data route" meta={list.meta} onPageChange={list.setPage} />
      </div>

      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? 'Edit Route' : 'Tambah Route'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Kode Route *</label>
              <input {...register('code', { required: 'Wajib diisi' })} className="input uppercase" placeholder="JKT-SBY" />
              {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code.message}</p>}
            </div>
            <div>
              <label className="label">Nama Route *</label>
              <input {...register('name', { required: 'Wajib diisi' })} className="input" placeholder="Jakarta - Surabaya" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Lokasi Asal *</label>
              <select {...register('originId', { required: 'Wajib diisi' })} className="select">
                <option value="">-- Pilih Asal --</option>
                {(locations || []).map((l: { id: string; name: string; code: string }) => <option key={l.id} value={l.id}>{l.code} - {l.name}</option>)}
              </select>
              {errors.originId && <p className="text-red-500 text-xs mt-1">{errors.originId.message}</p>}
            </div>
            <div>
              <label className="label">Lokasi Tujuan *</label>
              <select {...register('destinationId', { required: 'Wajib diisi' })} className="select">
                <option value="">-- Pilih Tujuan --</option>
                {(locations || []).map((l: { id: string; name: string; code: string }) => <option key={l.id} value={l.id}>{l.code} - {l.name}</option>)}
              </select>
              {errors.destinationId && <p className="text-red-500 text-xs mt-1">{errors.destinationId.message}</p>}
            </div>
            <div>
              <label className="label">Jarak (km)</label>
              <input {...register('distance', { valueAsNumber: true })} type="number" className="input" placeholder="780" />
            </div>
            <div>
              <label className="label">Estimasi Hari</label>
              <input {...register('estimatedDays', { valueAsNumber: true })} type="number" className="input" placeholder="2" />
            </div>
            <div className="col-span-2">
              <label className="label">Deskripsi</label>
              <textarea {...register('description')} className="input resize-none" rows={2} placeholder="Deskripsi rute..." />
            </div>
            <div className="flex items-center gap-2">
              <input {...register('isActive')} type="checkbox" id="routeActive" className="w-4 h-4 accent-ckb-teal" defaultChecked />
              <label htmlFor="routeActive" className="text-sm text-gray-700">Route Aktif</label>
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
        <p className="text-gray-600 mb-6">Yakin ingin menghapus route ini?</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }} disabled={deleteMutation.isPending} className="btn-danger">Hapus</button>
        </div>
      </Modal>
    </div>
  );
}
