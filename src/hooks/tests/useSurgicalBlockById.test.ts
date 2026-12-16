import { renderHook, waitFor } from '@testing-library/react';
import { openmrsFetch } from '@openmrs/esm-framework';
import { SWRConfig } from 'swr';
import React from 'react';

import { useSurgicalBlockById } from '../useSurgicalBlockById';

jest.mock('@openmrs/esm-framework', () => ({
  openmrsFetch: jest.fn(),
}));

const mockOpenmrsFetch = jest.mocked(openmrsFetch);

const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(SWRConfig, { value: { provider: () => new Map(), dedupingInterval: 0 } }, children);

describe('useSurgicalBlockById', () => {
  beforeEach(() => {
    mockOpenmrsFetch.mockReset();
  });

  it.each([null, undefined, ''])('does not fetch when the id is %p', (id) => {
    const { result } = renderHook(() => useSurgicalBlockById(id), { wrapper });

    expect(mockOpenmrsFetch).not.toHaveBeenCalled();
    expect(result.current.surgicalBlock).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it('fetches the block when an id is provided', async () => {
    mockOpenmrsFetch.mockResolvedValue({ data: { uuid: 'block-uuid' } } as never);

    const { result } = renderHook(() => useSurgicalBlockById('block-uuid'), { wrapper });

    await waitFor(() => expect(result.current.surgicalBlock).toEqual({ uuid: 'block-uuid' }));
    expect(mockOpenmrsFetch).toHaveBeenCalledWith(expect.stringMatching(/\/surgicalBlock\/block-uuid\?v=full$/));
  });
});
