import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';

interface UseListOptions {
  endpoint: string;
  queryKey: string;
  defaultLimit?: number;
}

export function useList<T>({ endpoint, queryKey, defaultLimit = 20 }: UseListOptions) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});

  const query = useQuery({
    queryKey: [queryKey, page, search, filters],
    queryFn: () =>
      api.get(endpoint, { params: { page, limit: defaultLimit, search: search || undefined, ...filters } })
        .then((r) => r.data),
    placeholderData: (prev) => prev,
  });

  return {
    data: (query.data?.data || []) as T[],
    meta: query.data?.meta,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    refetch: query.refetch,
    page,
    setPage,
    search,
    setSearch: (v: string) => { setSearch(v); setPage(1); },
    filters,
    setFilter: (key: string, value: string) => { setFilters((f) => ({ ...f, [key]: value })); setPage(1); },
    clearFilters: () => { setFilters({}); setPage(1); },
  };
}

interface UseCrudOptions {
  queryKey: string;
  endpoint: string;
}

export function useCrud({ queryKey, endpoint }: UseCrudOptions) {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: [queryKey] });

  const createMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => api.post(endpoint, data).then((r) => r.data),
    onSuccess: (res) => { toast.success(res.message || 'Berhasil disimpan'); invalidate(); },
    onError: (err: { response?: { data?: { message?: string } } }) => toast.error(err.response?.data?.message || 'Gagal menyimpan'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) =>
      api.put(`${endpoint}/${id}`, data).then((r) => r.data),
    onSuccess: (res) => { toast.success(res.message || 'Berhasil diperbarui'); invalidate(); },
    onError: (err: { response?: { data?: { message?: string } } }) => toast.error(err.response?.data?.message || 'Gagal memperbarui'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`${endpoint}/${id}`).then((r) => r.data),
    onSuccess: (res) => { toast.success(res.message || 'Berhasil dihapus'); invalidate(); },
    onError: (err: { response?: { data?: { message?: string } } }) => toast.error(err.response?.data?.message || 'Gagal menghapus'),
  });

  return { createMutation, updateMutation, deleteMutation };
}
