import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const BriefContext = createContext(null);
const SESSION_KEY = 'briefready_session_v3';

export const INITIAL_SIGN_OFF = () => ({
  client: { signed: false, name: '', note: '', signedAt: null },
  developer: { signed: false, name: '', note: '', signedAt: null },
});

function loadTabSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function BriefProvider({ children }) {
  // Tab-local sessionStorage survives accidental page refreshes (F5) while staying private
  // (automatically cleared when the tab closes; server persistence is strictly opt-in via Share Links)
  const initial = loadTabSession();

  const [brief, setBrief] = useState(initial?.brief || null);
  const [previousBrief, setPreviousBrief] = useState(initial?.previousBrief || null);
  const [shareMeta, setShareMeta] = useState(initial?.shareMeta || null);
  const [signOff, setSignOff] = useState(initial?.signOff || INITIAL_SIGN_OFF);
  const [viewMode, setViewMode] = useState(initial?.viewMode || 'client'); // 'client' | 'developer'
  const [analyserInput, setAnalyserInput] = useState(initial?.analyserInput || '');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          brief,
          previousBrief,
          shareMeta,
          signOff,
          viewMode,
          analyserInput,
        })
      );
    } catch {
      // Non-fatal if sessionStorage is unavailable or full
    }
  }, [brief, previousBrief, shareMeta, signOff, viewMode, analyserInput]);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((current) => (current && current.message === message ? null : current));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const startFreshBrief = useCallback((newBrief) => {
    setBrief(newBrief);
    setPreviousBrief(null);
    setShareMeta(null);
    setSignOff(INITIAL_SIGN_OFF());
  }, []);

  const applyUpdatedBrief = useCallback((updatedBrief) => {
    setBrief((current) => {
      if (current) {
        setPreviousBrief(current);
      }
      return updatedBrief;
    });
  }, []);

  const hydrateSharedRecord = useCallback((record) => {
    setBrief(record.brief || null);
    setPreviousBrief(record.previousBrief || null);
    setSignOff(record.signOff || INITIAL_SIGN_OFF());
    setShareMeta({
      token: record.token,
      expiresAt: record.expiresAt,
      updatedAt: record.updatedAt,
      storageMode: record.storageMode,
    });
  }, []);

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
        previousBrief,
        setPreviousBrief,
        shareMeta,
        setShareMeta,
        signOff,
        setSignOff,
        startFreshBrief,
        applyUpdatedBrief,
        hydrateSharedRecord,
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
