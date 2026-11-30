import React, { useEffect, useMemo, useState } from 'react';
import { Briefcase, Home, DollarSign } from 'lucide-react';
import apiRequest from '../ApiRequest';

function formatCount(n) {
  return typeof n === 'number' ? n.toLocaleString() : '—';
}

function formatPay(n) {
  if (typeof n !== 'number') return null;
  return `$${Math.round(n).toLocaleString()}/yr`;
}

// Each view just picks which breakdown array to read and what to call its
// rows -- same {label, count} shape either way, so the bar list itself
// never needs to know which dimension it's drawing.
const VIEWS = [
  { key: 'category', label: 'Category', dataKey: 'by_category', rowLabel: (row) => row.category },
  { key: 'seniority', label: 'Seniority', dataKey: 'by_seniority', rowLabel: (row) => row.label },
  { key: 'location', label: 'Location', dataKey: 'by_location', rowLabel: (row) => row.location },
];

/** Job Board stats panel -- headline tiles (hero numbers, no chart needed
 * for a single figure) plus a bar-list breakdown the viewer can switch
 * between Category / Seniority / Location for, backed by /tachlis/stats.
 * One hue throughout (var(--accent)) since every bar in a given view is
 * the same series (a count), distinguished by its own direct label, not
 * by color -- no legend needed. Collapses to nothing (returns null) until
 * the first successful fetch, same as EstatesStatsBar, rather than
 * showing a loading skeleton for a panel this secondary. */
export default function JobMarketStats() {
  const [stats, setStats] = useState(null);
  const [view, setView] = useState('category');

  useEffect(() => {
    let cancelled = false;
    apiRequest('GET', null, '/tachlis/stats')
      .then((data) => { if (!cancelled) setStats(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const activeView = VIEWS.find((v) => v.key === view) || VIEWS[0];
  const rows = useMemo(() => {
    if (!stats) return [];
    return (stats[activeView.dataKey] || [])
      .map((row) => ({ label: activeView.rowLabel(row), count: row.count }))
      .filter((row) => row.label)
      .slice(0, 8);
  }, [stats, activeView]);
  const totalForView = rows.reduce((sum, r) => sum + r.count, 0);
  const maxCount = Math.max(1, ...rows.map((r) => r.count));

  if (!stats || !stats.total_jobs) return null;

  return (
    <div className="gs-card" style={{ padding: '14px 16px', marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
          <Briefcase size={15} /> <strong>{formatCount(stats.total_jobs)}</strong> active jobs
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: 'var(--muted)' }}>
          <Home size={15} /> {formatCount(stats.remote_jobs)} remote &middot; {formatCount(stats.onsite_jobs)} on-site
        </div>
        {stats.median_annual_pay != null && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: 'var(--muted)' }}>
            <DollarSign size={15} /> {formatPay(stats.median_annual_pay)} median listed pay
            <span style={{ fontSize: 12 }}>({formatCount(stats.jobs_with_pay_listed)} listing pay)</span>
          </div>
        )}
      </div>

      <div role="tablist" aria-label="Break down jobs by" style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
        {VIEWS.map((v) => (
          <button
            key={v.key}
            type="button"
            role="tab"
            aria-selected={v.key === view}
            className={`gs-btn gs-btn-sm${v.key === view ? ' gs-btn-primary' : ' gs-btn-outline'}`}
            onClick={() => setView(v.key)}
          >
            {v.label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
          Not enough {activeView.label.toLowerCase()} data yet.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {rows.map((row) => {
            const pct = totalForView ? Math.round((row.count / totalForView) * 100) : 0;
            return (
              <div
                key={row.label}
                style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}
                title={`${row.label}: ${row.count} job${row.count === 1 ? '' : 's'} (${pct}%)`}
              >
                <span style={{ flex: '0 1 160px', minWidth: 90, color: 'var(--text, inherit)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {row.label}
                </span>
                <div style={{ flex: 1, height: 8, background: 'var(--border, #e5e1d6)', borderRadius: 4, overflow: 'hidden', minWidth: 60 }}>
                  <div style={{ height: '100%', width: `${(row.count / maxCount) * 100}%`, background: 'var(--accent)', borderRadius: 4 }} />
                </div>
                <span style={{ flexShrink: 0, color: 'var(--muted)', minWidth: 68, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                  {row.count} &middot; {pct}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
