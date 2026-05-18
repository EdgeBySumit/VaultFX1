import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../services/api';

// --- QUERIES ---

export const useJournalTrades = () => {
  return useQuery({
    queryKey: ['trades', 'journal'],
    queryFn: api.getJournalTrades,
  });
};

export const useRecentTrades = () => {
  return useQuery({
    queryKey: ['trades', 'recent'],
    queryFn: api.getRecentTrades,
  });
};

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['analytics', 'stats'],
    queryFn: api.getDashboardStats,
  });
};

export const useEquityData = () => {
  return useQuery({
    queryKey: ['analytics', 'equity'],
    queryFn: api.getEquityData,
  });
};

export const useWinLossData = () => {
  return useQuery({
    queryKey: ['analytics', 'winloss'],
    queryFn: api.getWinLossData,
  });
};

export const useAnalyticsData = () => {
  return useQuery({
    queryKey: ['analytics', 'deep'],
    queryFn: api.getAnalyticsData,
  });
};

export const usePlaybooks = () => {
  return useQuery({
    queryKey: ['playbooks'],
    queryFn: api.getPlaybooks,
  });
};

// --- MUTATIONS ---

export const useAddTrade = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.addTrade,
    onSuccess: () => {
      // Invalidate everything related to trades so the whole app updates instantly
      queryClient.invalidateQueries({ queryKey: ['trades'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};

export const useUpdateTrade = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ticket, tradeData }) => api.updateTrade(ticket, tradeData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trades'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};

export const useAddPlaybook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.addPlaybook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playbooks'] });
    },
  });
};

export const useUpdatePlaybook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, playbookData }) => api.updatePlaybook(id, playbookData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playbooks'] });
      queryClient.invalidateQueries({ queryKey: ['trades'] }); // Setup names might change
    },
  });
};

export const useDeletePlaybook = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deletePlaybook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playbooks'] });
    },
  });
};