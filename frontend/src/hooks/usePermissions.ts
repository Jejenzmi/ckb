import { useAuthStore } from '../store/authStore';

export function usePermissions() {
  const { user } = useAuthStore();
  const role = user?.role ?? '';

  const isAdmin   = role === 'ADMIN';
  const isManager = role === 'MANAGER';

  return {
    role,
    isAdmin,
    isManager,
    isStaff: role === 'STAFF',

    // Master data: hanya ADMIN yang bisa kelola
    canAddMaster:    isAdmin,
    canEditMaster:   isAdmin,
    canDeleteMaster: isAdmin,

    // Operasional: Movement, Storage (semua role bisa tambah/edit)
    canAddOperational:    true,
    canEditOperational:   true,
    canDeleteOperational: isAdmin || isManager,

    // Finansial: Demurrage
    canAddFinancial:    isAdmin || isManager,
    canEditFinancial:   isAdmin || isManager,
    canDeleteFinancial: isAdmin,
    canSettleFinancial: isAdmin || isManager,
  };
}
