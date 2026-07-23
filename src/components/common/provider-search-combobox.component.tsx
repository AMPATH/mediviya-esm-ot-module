import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ComboBox } from '@carbon/react';

import { useProvider, useProviderSearch } from '../../hooks/useProviders';

interface ProviderOption {
  id: string;
  text: string;
}

interface ProviderSearchComboboxProps {
  id: string;
  /** Currently selected provider uuid (react-hook-form value). */
  value: string;
  /** Called with the selected provider uuid (empty string when cleared). */
  onChange: (providerUuid: string) => void;
  onBlur?: () => void;
  titleText: React.ReactNode;
  placeholder?: string;
  invalid?: boolean;
  invalidText?: string;
  disabled?: boolean;
  className?: string;
  /**
   * Optional known provider for the current `value` (e.g. a block's existing
   * surgeon), used to show its name without an extra lookup.
   */
  initialProvider?: { uuid: string; display: string } | null;
}

/** Debounces a rapidly-changing value so we only search once typing settles. */
function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handle = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(handle);
  }, [value, delayMs]);
  return debounced;
}

/**
 * A searchable provider selector backed by server-side search. Replaces the
 * old dropdown that rendered the entire provider list, so we only ever fetch a
 * small, bounded set of matches as the user types.
 */
const ProviderSearchCombobox: React.FC<ProviderSearchComboboxProps> = ({
  id,
  value,
  onChange,
  onBlur,
  titleText,
  placeholder,
  invalid,
  invalidText,
  disabled,
  className,
  initialProvider = null,
}) => {
  const { t } = useTranslation();
  const [inputText, setInputText] = useState('');
  const debouncedText = useDebouncedValue(inputText, 300);
  const { providers } = useProviderSearch(debouncedText);

  // Resolve the display name for a pre-selected value only when we don't
  // already know it from `initialProvider` (avoids a redundant request).
  const knownDisplay = initialProvider?.uuid === value ? initialProvider?.display : undefined;
  const { provider: fetchedProvider } = useProvider(value && !knownDisplay ? value : '');

  const selectedItem = useMemo<ProviderOption | null>(() => {
    if (!value) return null;
    if (knownDisplay) return { id: value, text: knownDisplay };
    if (fetchedProvider?.uuid === value) return { id: value, text: fetchedProvider.display };
    const match = providers?.find((provider) => provider.uuid === value);
    if (match) return { id: value, text: match.display };
    return { id: value, text: value };
  }, [value, knownDisplay, fetchedProvider, providers]);

  const items = useMemo<ProviderOption[]>(() => {
    const results = (providers ?? []).map((provider) => ({ id: provider.uuid, text: provider.display }));
    // Keep the current selection visible even if it isn't in the latest results.
    if (selectedItem && !results.some((result) => result.id === selectedItem.id)) {
      return [selectedItem, ...results];
    }
    return results;
  }, [providers, selectedItem]);

  return (
    <ComboBox
      id={id}
      className={className}
      titleText={titleText}
      placeholder={placeholder ?? t('searchSurgeon', 'Search for a surgeon')}
      items={items}
      itemToString={(item: ProviderOption | null) => (item ? item.text : '')}
      selectedItem={selectedItem}
      onChange={({ selectedItem: nextItem }: { selectedItem: ProviderOption | null }) =>
        onChange(nextItem ? nextItem.id : '')
      }
      onInputChange={(text: string) => setInputText(text ?? '')}
      // Results are already filtered server-side; don't filter again on the client.
      shouldFilterItem={() => true}
      onBlur={onBlur}
      invalid={invalid}
      invalidText={invalidText}
      disabled={disabled}
    />
  );
};

export default ProviderSearchCombobox;
