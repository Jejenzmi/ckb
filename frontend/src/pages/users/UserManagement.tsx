import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pencil, Trash2, ShieldCheck, User as UserIcon, Eye, EyeOff } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import { useList, useCrud } from '../../hooks/useApi';
import { useAuthStore } from '../../store/authStore';
import { User, UserRole } from '../../types';

const ROLES: { value: UserRole; label: string; desc: string; color: string }[] = [
  { value: 'ADMIN',   label: 'Administrator', desc: 'Akses penuh ke semua fitur termasuk manajemen pengguna', color: 'bg-red-100 text-red-700 border-red-200' },
  { value: 'MANAGER', label: 'Manager',        desc: 'Kelola operasional & data master, tanpa manajemen pengguna', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { value: 'STAFF',   label: 'Staff',          desc: 'Input Container In/Out & Penyimpanan, lihat data referensi', color: 'bg-green-100 text-green-700 border-green-200' },
];

const ROLE_BADGE: Record<string, string> = {
  ADMIN:   'bg-red-100 text-red-700 border border-red-200',
  MANAGER: 'bg-blue-100 text-blue-700 border border-blue-200',
  STAFF:   'bg-green-100 text-green-700 border border-green-200',
};

interface UserForm {
  username: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export default function UserManagement() {
  const { user: currentUser } = useAuthStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<User | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showPass, setShowPass] = useState(false);

  const list = useList<User>({ endpoint: '/users', queryKey: 'users' });
  const { createMutation, updateMutation, deleteMutation } = useCrud({ queryKey: 'users', endpoint: '/users' });

  const { register, handleSubmit, reset, formState: { errors }, watch } = useForm<UserForm>();

  const openAdd = () => {
    setEditItem(null);
    reset({ role: 'STAFF' });
    setShowPass(false);
    setModalOpen(true);
  };
  const openEdit = (item: User) => {
    setEditItem(item);
    reset({ username: item.username, name: item.name, email: item.email || '', role: item.role, password: '' });
    setShowPass(false);
    setModalOpen(true);
  };
  const closeModal = () => { setModalOpen(false); setEditItem(null); };

  const onSubmit = async (data: UserForm) => {
    const payload: Record<string, unknown> = { name: data.name, email: data.email, role: data.role };
    if (!editItem) {
      payload.username = data.username;
      payload.password = data.password;
    } else if (data.password) {
      payload.password = data.password;
    }
    if (editItem) await updateMutation.mutateAsync({ id: editItem.id, data: payload });
    else await createMutation.mutateAsync(payload);
    closeModal();
  };

  const selectedRole = watch('role');

  const columns = [
    {
      key: 'avatar', label: '', render: (r: User) => (
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
          style={{ background: r.role === 'ADMIN' ? 'linear-gradient(135deg,#dc2626,#ef4444)' : r.role === 'MANAGER' ? 'linear-gradient(135deg,#2563eb,#3b82f6)' : 'linear-gradient(135deg,#16a34a,#22c55e)' }}>
          {r.name[0].toUpperCase()}
        </div>
      ),
    },
    { key: 'name', label: 'Nama', render: (r: User) => <span className="font-semibold text-gray-800">{r.name}</span> },
    { key: 'username', label: 'Username', render: (r: User) => <span className="font-mono text-sm text-gray-500">@{r.username}</span> },
    { key: 'email', label: 'Email', render: (r: User) => r.email || '-' },
    {
      key: 'role', label: 'Role', render: (r: User) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${ROLE_BADGE[r.role]}`}>
          <ShieldCheck size={11} />
          {ROLES.find(x => x.value === r.role)?.label || r.role}
        </span>
      ),
    },
    {
      key: 'actions', label: '', render: (r: User) => (
        <div className="flex items-center gap-1 justify-end">
          <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="p-1.5 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors">
            <Pencil size={14} />
          </button>
          {r.id !== currentUser?.id && (
            <button onClick={(e) => { e.stopPropagation(); setDeleteId(r.id); }} className="p-1.5 hover:bg-red-100 rounded-lg text-red-500 transition-colors">
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Info banner */}
      <div className="mb-5 p-4 rounded-xl border border-blue-100 bg-blue-50 flex items-start gap-3">
        <ShieldCheck size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-semibold text-blue-800 text-sm">Manajemen Pengguna — Khusus Administrator</p>
          <p className="text-blue-600 text-xs mt-0.5">Kelola akun pengguna sistem beserta hak akses (role) masing-masing. Perubahan role berlaku segera setelah pengguna login ulang.</p>
        </div>
      </div>

      {/* Role guide */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {ROLES.map((r) => (
          <div key={r.value} className="card p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${r.color}`}>{r.value}</span>
              <span className="font-bold text-sm text-gray-800">{r.label}</span>
            </div>
            <p className="text-xs text-gray-500">{r.desc}</p>
          </div>
        ))}
      </div>

      <PageHeader
        title="Manajemen Pengguna"
        subtitle={`${list.meta?.total ?? 0} pengguna terdaftar`}
        onAdd={openAdd}
        addLabel="Tambah Pengguna"
        search={list.search}
        onSearch={list.setSearch}
        onRefresh={() => list.refetch()}
      />

      <div className="card p-0 overflow-hidden">
        <DataTable
          columns={columns}
          data={list.data}
          loading={list.isLoading}
          keyExtractor={(r) => r.id}
          onRowClick={openEdit}
          emptyMessage="Belum ada pengguna"
          meta={list.meta}
          onPageChange={list.setPage}
        />
      </div>

      {/* Form Modal */}
      <Modal isOpen={modalOpen} onClose={closeModal} title={editItem ? `Edit Pengguna — ${editItem.name}` : 'Tambah Pengguna Baru'} size="md">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          {/* Role selector */}
          <div>
            <label className="label">Role / Jabatan *</label>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => (
                <label key={r.value} className={`relative flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 cursor-pointer transition-all text-center
                  ${selectedRole === r.value ? 'border-ckb-teal bg-ckb-teal-pale' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input {...register('role', { required: true })} type="radio" value={r.value} className="sr-only" />
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${r.color}`}>{r.value}</span>
                  <span className="text-xs font-bold text-gray-700">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Nama Lengkap *</label>
              <input {...register('name', { required: 'Wajib diisi' })} className="input" placeholder="Budi Santoso" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label">Username *</label>
              <input
                {...register('username', { required: !editItem ? 'Wajib diisi' : false })}
                className="input font-mono"
                placeholder="budi.santoso"
                readOnly={!!editItem}
                style={editItem ? { backgroundColor: '#f9fafb', color: '#9ca3af' } : {}}
              />
              {editItem && <p className="text-gray-400 text-xs mt-1">Username tidak dapat diubah</p>}
              {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
            </div>

            <div>
              <label className="label">Email</label>
              <input {...register('email')} type="email" className="input" placeholder="budi@ckb.co.id" />
            </div>

            <div className="col-span-2">
              <label className="label">{editItem ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password *'}</label>
              <div className="relative">
                <input
                  {...register('password', {
                    required: !editItem ? 'Wajib diisi' : false,
                    minLength: { value: 6, message: 'Minimal 6 karakter' },
                  })}
                  type={showPass ? 'text' : 'password'}
                  className="input pr-10"
                  placeholder={editItem ? '••••••••' : 'Min. 6 karakter'}
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
          </div>

          {/* Preview hak akses */}
          {selectedRole && (
            <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Hak Akses Role {selectedRole}</p>
              <div className="space-y-1 text-xs text-gray-600">
                {selectedRole === 'ADMIN' && <>
                  <p>✅ Semua modul (baca, tambah, edit, hapus)</p>
                  <p>✅ Manajemen pengguna & role</p>
                  <p>✅ Konfigurasi sistem</p>
                </>}
                {selectedRole === 'MANAGER' && <>
                  <p>✅ Semua modul operasional & master data (tambah, edit)</p>
                  <p>✅ Kelola demurrage & tarif</p>
                  <p>❌ Tidak dapat hapus data master</p>
                  <p>❌ Tidak dapat kelola pengguna</p>
                </>}
                {selectedRole === 'STAFF' && <>
                  <p>✅ Input Container In/Out & Penyimpanan</p>
                  <p>✅ Lihat data referensi (container, lokasi, dll)</p>
                  <p>❌ Tidak dapat ubah data master</p>
                  <p>❌ Tidak dapat akses tarif & demurrage</p>
                </>}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <button type="button" onClick={closeModal} className="btn-secondary">Batal</button>
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="btn-primary">
              <UserIcon size={14} />
              {(createMutation.isPending || updateMutation.isPending) ? 'Menyimpan...' : editItem ? 'Perbarui' : 'Buat Pengguna'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Hapus Pengguna" size="sm">
        <p className="text-gray-600 mb-2">Yakin ingin menghapus pengguna ini?</p>
        <p className="text-red-600 text-sm mb-6">Pengguna yang dihapus tidak dapat dikembalikan dan akan kehilangan akses sistem.</p>
        <div className="flex justify-end gap-2">
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Batal</button>
          <button
            onClick={async () => { if (deleteId) { await deleteMutation.mutateAsync(deleteId); setDeleteId(null); } }}
            disabled={deleteMutation.isPending}
            className="btn-danger"
          >
            {deleteMutation.isPending ? 'Menghapus...' : 'Hapus Pengguna'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
