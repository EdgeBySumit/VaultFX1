import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../services/api';

// ---------------------------------------------------------
// QUERIES (Fetching Data)
// ---------------------------------------------------------

export const usePlaybooks = () => {
  return useQuery({
    queryKey: ['playbooks'],
    queryFn: api.getPlaybooks,
    // Playbooks don't change as often as trades, cache them a bit longer
    staleTime: 1000 * 60 * 10, 
  });
};

// ---------------------------------------------------------
// MUTATIONS (Modifying Data)
// ---------------------------------------------------------

export const useAddPlaybook = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.addPlaybook,
    onSuccess: () => {
      // Instantly refresh the playbooks list across the entire app
      queryClient.invalidateQueries({ queryKey: ['playbooks'] });
    },
  });
};

export const useUpdatePlaybook = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    // React Query mutations only accept a single variable, so we pass an object
    mutationFn: ({ id, playbookData }) => api.updatePlaybook(id, playbookData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playbooks'] });
      
      // CRITICAL: If a setup name changes, we must invalidate trades too, 
      // otherwise the Journal will show the old setup name.
      queryClient.invalidateQueries({ queryKey: ['trades'] }); 
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};

export const useDeletePlaybook = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.deletePlaybook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playbooks'] });
      // Invalidate trades in case deleted setups affect UI rendering elsewhere
      queryClient.invalidateQueries({ queryKey: ['trades'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });
};