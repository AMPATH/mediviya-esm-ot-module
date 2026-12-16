import useSWR from 'swr';
import { openmrsFetch } from '@openmrs/esm-framework';

import { type ISurgicalBlock } from '../utils/types';
import { baseApiUrl } from '../utils/constants';

export const useSurgicalBlockById = (id: string | null | undefined) => {
  // A null key tells SWR not to fetch (e.g. when creating a new block there is no id yet).
  const { data, isLoading, error, isValidating } = useSWR<{ data: ISurgicalBlock }>(
    id ? `${baseApiUrl}/surgicalBlock/${id}?v=full` : null,
    openmrsFetch,
  );

  return {
    surgicalBlock: data?.data ?? null,
    isLoading,
    error,
    isValidating,
  };
};
