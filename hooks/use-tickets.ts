import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export function useTickets(assetName?: string, technician?: string) {
  const params = new URLSearchParams();
  if (assetName) params.append('asset_name', assetName);
  if (technician) params.append('technician', technician);

  const queryString = params.toString();
  const url = `/api/tickets${queryString ? '?' + queryString : ''}`;

  const { data, error, isLoading, mutate } = useSWR(url, fetcher);

  return {
    tickets: data?.tickets || [],
    isLoading,
    error,
    mutate,
  };
}

export function useTicket(id: string) {
  const { data, error, isLoading } = useSWR(
    id ? `/api/tickets/${id}` : null,
    fetcher
  );

  return {
    ticket: data?.ticket,
    isLoading,
    error,
  };
}

export function useAnalytics() {
  const { data, error, isLoading, mutate } = useSWR('/api/analytics', fetcher);

  return {
    analytics: data?.analytics || {
      totalOpenTickets: 0,
      totalRevenue: 0,
      mostServicedAsset: 'N/A',
      criticalIssuesCount: 0,
    },
    isLoading,
    error,
    mutate,
  };
}

export function useAssets() {
  const { data, error, isLoading } = useSWR('/api/assets', fetcher);

  return {
    assets: data?.assets || [],
    isLoading,
    error,
  };
}
