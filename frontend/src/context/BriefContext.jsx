import { createContext, useContext, useState, useCallback } from 'react';

const BriefContext = createContext(null);

export function BriefProvider({ children }) {
  // In-memory session state only (no database / persistent storage of client requests)
  const [brief, setBrief] = useState(null);
  const [viewMode, setViewMode] = useState('client'); // 'client' | 'developer'
  const [analyserInput, setAnalyserInput] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((current) => (current && current.message === message ? null : current));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const copyText = useCallback(
    async (text, successMessage = 'Copied to clipboard!') => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const textarea = document.createElement('textarea');
          textarea.value = text;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          document.execCommand('copy');
          document.body.removeChild(textarea);
        }
        showToast(successMessage, 'success');
        return true;
      } catch {
        showToast('Could not copy automatically. Please select and copy manually.', 'error');
        return false;
      }
    },
    [showToast]
  );

  const updateBriefField = useCallback((field, value) => {
    setBrief((prev) => (prev ? { ...prev, [field]: value } : prev));
  }, []);

  const updateListItem = useCallback((listKey, itemId, updates) => {
    setBrief((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [listKey]: (prev[listKey] || []).map((item) =>
          item.id === itemId ? { ...item, ...updates } : item
        ),
      };
    });
  }, []);

  const addListItem = useCallback((listKey, newItem) => {
    setBrief((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [listKey]: [
          ...(prev[listKey] || []),
          { id: `${listKey}-${Date.now()}`, ...newItem },
        ],
      };
    });
  }, []);

  const removeListItem = useCallback((listKey, itemId) => {
    setBrief((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        [listKey]: (prev[listKey] || []).filter((item) => item.id !== itemId),
      };
    });
  }, []);

  return (
    <BriefContext.Provider
      value={{
        brief,
        setBrief,
        viewMode,
        setViewMode,
        analyserInput,
        setAnalyserInput,
        toast,
        showToast,
        dismissToast,
        copyText,
        updateBriefField,
        updateListItem,
        addListItem,
        removeListItem,
      }}
    >
      {children}
    </BriefContext.Provider>
  );
}

export function useBrief() {
  const ctx = useContext(BriefContext);
  if (!ctx) {
    throw new Error('useBrief must be used within a BriefProvider');
  }
  return ctx;
}
