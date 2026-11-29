import React, { useEffect, useState } from 'react';
import { Briefcase, Home, DollarSign } from 'lucide-react';
import apiRequest from '../ApiRequest';

function formatCount(n) {
  return typeof n === 'number' ? n.toLocaleString() : '—';
}

function formatPay(n) {
  if (typeof n !== 'number') return null;
  return `$${Math.round(n).toLocaleString()}/yr`;
}

/** Job Board stats panel -- mirrors EstatesStatsBar's "quiet live-count
 * row fed by a /stats endpoint" pattern, extended with the breakdowns
 * job_classifier.py's normalized category/seniority actually make
 * meaningful: a top-categories bar list (CSS width bars, no charting
 * library -- this codebase's SimpleCharts.js only covers time-series line
 * charts, and a one-off bar list doesn't need one) plus the headline
 * tiles. Collapses to nothing (returns null) until the first successful
 * fetch, same as EstatesStatsBar, rather than showing a loading skeleton
 * for a panel this secondary. */
export default function JobMarketStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiRequest('GET', null, '/tachlis/stats')
      .then((data) => { if (!cancelled) setStats(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  if (!stats || !stats.total_jobs) return null;

  const topCategories = (stats.by_category || []).slice(0, 6);
  const maxCategoryCount = Math.max(1, ...topCategories.map((c) => c.count));

  return (
    <div className="gs-card" style={{ padding: '14px 16px', marginBottom: 16 }}>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: topCategories.length ? 14 : 0 }}>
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

      {topCategories.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {topCategories.map((c) => (
            <div key={c.category} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
              <span style={{ width: 140, flexShrink: 0, color: 'var(--muted)' }}>{c.category}</span>
              <div style={{ flex: 1, height: 7, background: 'var(--border, #e5e1d6)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(c.count / maxCategoryCount) * 100}%`, background: 'var(--accent)', borderRadius: 4 }} />
              </div>
              <span style={{ width: 28, textAlign: 'right', flexShrink: 0 }}>{c.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
