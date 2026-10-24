// apps/server/web/lib/editor/tabSync.ts
// Multi-tab safety for the same draft.
// Broadcasts active tab presence and detects foreign tab edits to prevent silent overwrite.

export interface TabSyncMessage {
  type: 'heartbeat' | 'edit';
  tabId: string;
  userId: string;
  draftId: string;
  timestamp: number;
}

const TAB_SYNC_STORAGE_KEY_PREFIX = 'inv:tab_sync:';

export function getTabSyncStorageKey(userId: string, draftId: string): string {
  return `${TAB_SYNC_STORAGE_KEY_PREFIX}${userId}:${draftId}`;
}

export function generateTabId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export interface TabCoordinator {
  tabId: string;
  notifyEdit: () => void;
  destroy: () => void;
}

/**
 * Sets up multi-tab coordination using the window 'storage' event.
 */
export function initTabCoordination(
  userId: string,
  draftId: string,
  onForeignActivity: (message: TabSyncMessage) => void,
): TabCoordinator {
  if (typeof window === 'undefined') {
    return {
      tabId: 'server',
      notifyEdit: () => undefined,
      destroy: () => undefined,
    };
  }

  const tabId = generateTabId();
  const storageKey = getTabSyncStorageKey(userId, draftId);

  const broadcast = (type: 'heartbeat' | 'edit') => {
    try {
      const msg: TabSyncMessage = {
        type,
        tabId,
        userId,
        draftId,
        timestamp: Date.now(),
      };
      localStorage.setItem(storageKey, JSON.stringify(msg));
    } catch {
      // Storage unavailable / blocked
    }
  };

  // Listen for storage events fired by other tabs
  const handleStorage = (e: StorageEvent) => {
    if (e.key !== storageKey || !e.newValue) return;
    try {
      const msg = JSON.parse(e.newValue) as TabSyncMessage;
      if (msg.tabId !== tabId && msg.userId === userId && msg.draftId === draftId) {
        onForeignActivity(msg);
      }
    } catch {
      // Ignore corrupted messages
    }
  };

  window.addEventListener('storage', handleStorage);

  // Announce presence on open
  broadcast('heartbeat');

  // Heartbeat every 15s to announce active tab
  const heartbeatTimer = setInterval(() => broadcast('heartbeat'), 15000);

  return {
    tabId,
    notifyEdit: () => broadcast('edit'),
    destroy: () => {
      clearInterval(heartbeatTimer);
      window.removeEventListener('storage', handleStorage);
    },
  };
}
