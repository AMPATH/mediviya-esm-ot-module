import { openmrsFetch, restBaseUrl } from '@openmrs/esm-framework';
import useSWR from 'swr';

import { type IProvider } from '../utils/types';

// Maximum number of providers requested per search. Keeps the payload small and
// the rendered option list bounded so we never load the entire provider table.
const PROVIDER_SEARCH_LIMIT = 20;
// Only the fields the UI actually needs, so each row stays lightweight.
const PROVIDER_REP = 'custom:(uuid,display)';

export function useProviders() {
  const apiUrl = `${restBaseUrl}/provider`;
  const { data, error, isLoading, isValidating } = useSWR<{ data: { results: Array<IProvider> } }, Error>(
    apiUrl,
    openmrsFetch,
  );

  return {
    providers: data ? data.data?.results : [],
    isLoading,
    error,
    isValidating,
  };
}

/**
 * Server-side provider search. Fetches a small, bounded page of providers that
 * match `searchTerm` (or the first page when the term is empty) instead of
 * loading the whole provider collection into the browser.
 */
export function useProviderSearch(searchTerm: string) {
  const trimmed = searchTerm?.trim() ?? '';
  const query = trimmed ? `q=${encodeURIComponent(trimmed)}&` : '';
  const apiUrl = `${restBaseUrl}/provider?${query}v=${PROVIDER_REP}&limit=${PROVIDER_SEARCH_LIMIT}`;

  const { data, error, isLoading, isValidating } = useSWR<{ data: { results: Array<IProvider> } }, Error>(
    apiUrl,
    openmrsFetch,
  );

  return {
    providers: data ? (data.data?.results ?? []) : [],
    isLoading,
    error,
    isValidating,
  };
}

/**
 * Resolves a single provider by uuid so a pre-selected value (e.g. when editing)
 * can be displayed by name without fetching the full provider list.
 */
export function useProvider(providerUuid: string) {
  const apiUrl = providerUuid ? `${restBaseUrl}/provider/${providerUuid}?v=${PROVIDER_REP}` : null;

  const { data, error, isLoading } = useSWR<{ data: IProvider }, Error>(apiUrl, openmrsFetch);

  return {
    provider: data?.data ?? null,
    isLoading,
    error,
  };
}
