'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { EVENT_TYPE_REGISTRY } from '@lets-celebrate/shared';
import { RequireAdmin } from '@/components/admin/RequireAdmin';
import { TemplatePreviewFrame } from '@/components/create/TemplatePreviewFrame';
import { useAdminLogout, useAdminMe, useAdminTemplates } from '@/lib/adminAuth';
import { listTemplates } from '@/templates';

export default function AdminDashboardPage() {
  return (
    <RequireAdmin>
      <AdminDashboardContent />
    </RequireAdmin>
  );
}

function AdminDashboardContent() {
  const router = useRouter();
  const { data: admin } = useAdminMe();
  const logout = useAdminLogout();
  const { data: templates, isLoading } = useAdminTemplates();
  const [selectedEventType, setSelectedEventType] = useState<string>('wedding');

  const handleLogout = async () => {
    await logout.mutateAsync();
    router.replace('/admin/login');
  };

  // Build full list of template items (using server data or local registry defaults)
  const allTemplates = useMemo(() => {
    if (templates && templates.length > 0) {
      return templates;
    }
    const registryItems = listTemplates();
    return registryItems.map((entry) => ({
      templateId: entry.manifest.templateId,
      manifest: entry.manifest,
      metadata: entry.createDefaultMetadata(`admin-preview-${entry.manifest.templateId}`),
      price: 499,
    }));
  }, [templates]);

  // Filter templates by the selected event type
  const filteredTemplates = useMemo(() => {
    if (selectedEventType === 'all') return allTemplates;
    return allTemplates.filter((item) => {
      const eventType = item.manifest?.eventType || item.templateId.split('-')[0];
      return eventType === selectedEventType;
    });
  }, [allTemplates, selectedEventType]);

  const selectedEventInfo = EVENT_TYPE_REGISTRY.find((e) => e.id === selectedEventType);

  return (
    <main
      style={{
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '2rem',
        background: '#111',
        minHeight: '100vh',
        color: '#e5e7eb',
      }}
    >
      {/* Top Admin Header Bar */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          borderBottom: '1px solid #333',
          paddingBottom: '1.25rem',
          marginBottom: '2rem',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '0.25rem',
            }}
          >
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.2em 0.6em',
                borderRadius: '4px',
                background: '#4c1d95',
                color: '#ddd6fe',
                border: '1px solid #6d28d9',
              }}
            >
              ADMIN PORTAL
            </span>
            <span style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
              Signed in as <strong style={{ color: '#fff' }}>{admin?.name}</strong> (
              {admin?.email})
            </span>
          </div>
          <h1 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
            Admin: Template Gallery & Editor
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: '0.45em 1em',
              background: '#27272a',
              border: '1px solid #3f3f46',
              color: '#f87171',
              borderRadius: '6px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Event Selection Controls */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          background: '#18181b',
          padding: '1.25rem',
          borderRadius: '10px',
          border: '1px solid #27272a',
          marginBottom: '2rem',
        }}
      >
        <div
          style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}
        >
          <label
            htmlFor="event-type-select"
            style={{ fontSize: '0.9rem', fontWeight: 600, color: '#e5e7eb' }}
          >
            Select Event:
          </label>
          <select
            id="event-type-select"
            value={selectedEventType}
            onChange={(e) => setSelectedEventType(e.target.value)}
            style={{
              background: '#27272a',
              color: '#fff',
              border: '1px solid #3f3f46',
              borderRadius: '6px',
              padding: '0.5em 1em',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none',
              minWidth: '220px',
            }}
          >
            <option value="all">All Events ({allTemplates.length} templates)</option>
            {EVENT_TYPE_REGISTRY.map((event) => {
              const count = allTemplates.filter(
                (t) => (t.manifest?.eventType || t.templateId.split('-')[0]) === event.id,
              ).length;
              return (
                <option key={event.id} value={event.id}>
                  {event.label} ({count})
                </option>
              );
            })}
          </select>
        </div>

        <div style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
          Showing <strong>{filteredTemplates.length}</strong> template
          {filteredTemplates.length === 1 ? '' : 's'} for{' '}
          <strong style={{ color: '#c084fc' }}>
            {selectedEventType === 'all'
              ? 'All Events'
              : (selectedEventInfo?.label ?? selectedEventType)}
          </strong>
        </div>
      </div>

      {isLoading && !templates ? (
        <div style={{ color: '#888', padding: '2rem 0' }}>Loading templates...</div>
      ) : filteredTemplates.length === 0 ? (
        <div style={{ color: '#aaa', padding: '3rem 0', textAlign: 'center' }}>
          No templates found for this event type.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(480px, 1fr))',
            gap: '1.75rem',
          }}
        >
          {filteredTemplates.map((item) => {
            const id = item.templateId;
            const name = item.manifest?.name || id;
            const eventType = item.manifest?.eventType || id.split('-')[0];
            const price = item.price ?? 499;

            return (
              <section
                key={id}
                style={{
                  background: '#18181b',
                  borderRadius: '12px',
                  border: '1px solid #27272a',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)',
                }}
              >
                {/* Header with Title and Price Tab */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem 1.25rem',
                    borderBottom: '1px solid #27272a',
                    background: '#1c1c20',
                    gap: '0.75rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <code
                      style={{
                        background: '#111',
                        color: '#facc15',
                        padding: '0.2em 0.5em',
                        borderRadius: '4px',
                        fontSize: '0.85rem',
                        fontWeight: 700,
                        border: '1px solid #333',
                      }}
                    >
                      {id}
                    </code>
                    <h2
                      style={{
                        fontSize: '1rem',
                        fontWeight: 600,
                        color: '#fff',
                        margin: 0,
                      }}
                    >
                      {name}
                    </h2>
                  </div>

                  <div
                    style={{
                      fontSize: '0.85rem',
                      background: '#064e3b',
                      color: '#6ee7b7',
                      padding: '0.25em 0.8em',
                      borderRadius: '9999px',
                      fontWeight: 700,
                      border: '1px solid #047857',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Price: ₹{price}
                  </div>
                </div>

                {/* Short Live Preview */}
                <div
                  style={{
                    position: 'relative',
                    background: '#0a0a0a',
                    borderBottom: '1px solid #27272a',
                    height: '320px',
                    overflow: 'hidden',
                  }}
                >
                  <TemplatePreviewFrame
                    metadata={item.metadata}
                    device="desktop"
                    label={`${name} short preview`}
                    height={320}
                  />
                </div>

                {/* Actions Footer */}
                <div
                  style={{
                    padding: '1rem 1.25rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    background: '#18181b',
                    marginTop: 'auto',
                  }}
                >
                  <Link
                    href={`/admin/editor?templateId=${encodeURIComponent(id)}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.5em 1.2em',
                      background: '#7c3aed',
                      color: '#fff',
                      borderRadius: '6px',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      textDecoration: 'none',
                      border: '1px solid #8b5cf6',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                    }}
                  >
                    <span>✏️ Open in Admin Editor</span>
                  </Link>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <Link
                      href={`/dev/template-preview?id=${encodeURIComponent(id)}&device=desktop`}
                      target="_blank"
                      style={{
                        display: 'inline-block',
                        padding: '0.4em 0.8em',
                        background: '#1e3a8a',
                        color: '#bfdbfe',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        textDecoration: 'none',
                        border: '1px solid #2563eb',
                      }}
                    >
                      🖥 Desktop ↗
                    </Link>

                    <Link
                      href={`/dev/template-preview?id=${encodeURIComponent(id)}&device=mobile`}
                      target="_blank"
                      style={{
                        display: 'inline-block',
                        padding: '0.4em 0.8em',
                        background: '#1e3a8a',
                        color: '#bfdbfe',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        textDecoration: 'none',
                        border: '1px solid #2563eb',
                      }}
                    >
                      📱 Mobile ↗
                    </Link>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
