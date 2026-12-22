'use client';

// Right panel: Selection / Theme / Event details tabs (WAI-ARIA tabs pattern).

import { useRef, useState, type KeyboardEvent } from 'react';
import { useEditorStrings } from '@/lib/i18n/useEditorStrings';
import { useEditor } from './EditorContext';
import { SelectionPanel } from './SelectionPanel';
import { ThemePanel } from './ThemePanel';
import { EventPanel } from './EventPanel';

type TabId = 'selection' | 'theme' | 'event';
const TABS: TabId[] = ['selection', 'theme', 'event'];

export function PropertiesPanel({
  initialTab,
  tabRequest,
}: {
  initialTab?: TabId;
  /** Opens a tab on demand; a new `seq` opens it again even if it was requested before. */
  tabRequest?: { tab: TabId; seq: number };
}) {
  const { s } = useEditorStrings();
  const [tab, setTab] = useState<TabId>(initialTab ?? 'selection');
  const [lastRequest, setLastRequest] = useState(tabRequest);
  if (tabRequest !== lastRequest) {
    setLastRequest(tabRequest);
    if (tabRequest) setTab(tabRequest.tab);
  }
  const selection = useEditor((st) => st.selection);
  const refs = useRef<Record<TabId, HTMLButtonElement | null>>({
    selection: null,
    theme: null,
    event: null,
  });

  // Selecting something on the canvas shows its properties.
  const [lastSelection, setLastSelection] = useState(selection);
  if (selection !== lastSelection) {
    setLastSelection(selection);
    if (selection) setTab('selection');
  }

  const labels: Record<TabId, string> = {
    selection: s.tabSelection,
    theme: s.tabTheme,
    event: s.tabEvent,
  };

  function onKeyDown(e: KeyboardEvent, index: number) {
    let next = index;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % TABS.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(TABS[next]);
    refs.current[TABS[next]]?.focus();
  }

  return (
    <div className="flex h-full min-h-0 flex-col" data-tour="properties">
      <div
        role="tablist"
        aria-label={s.tabSelection}
        className="flex border-b border-gray-200 dark:border-gray-800"
      >
        {TABS.map((id, i) => (
          <button
            key={id}
            ref={(el) => {
              refs.current[id] = el;
            }}
            role="tab"
            id={`editor-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`editor-tabpanel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`flex-1 px-2 py-2.5 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-purple-600 ${
              tab === id
                ? 'border-b-2 border-purple-600 text-purple-700 dark:text-purple-300'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100'
            }`}
          >
            {labels[id]}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`editor-tabpanel-${tab}`}
        aria-labelledby={`editor-tab-${tab}`}
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto p-4"
      >
        {tab === 'selection' && <SelectionPanel />}
        {tab === 'theme' && <ThemePanel />}
        {tab === 'event' && <EventPanel />}
      </div>
    </div>
  );
}
