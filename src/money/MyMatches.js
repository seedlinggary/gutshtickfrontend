import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Bell, Briefcase } from 'lucide-react';
import apiRequest from '../ApiRequest';
import { PostCard } from './Tachlis';

/** "Jobs that fit you" -- GET /tachlis/matches, which reuses every saved
 * Job Board alert this user has (same filters the alert email already
 * matches against) to build a personal list, deduped, newest first. No
 * alerts yet -> a prompt pointing at the Job Board's own "Get Alerts"
 * button instead of an empty page, since that's the one thing that makes
 * this page have anything to show. */
export default function MyMatches() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [hasAlerts, setHasAlerts] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const load = (p) => {
    const setBusy = p === 1 ? setLoading : setLoadingMore;
    setBusy(true);
    apiRequest('GET', null, `/tachlis/matches?page=${p}`)
      .then((res) => {
        setPosts((prev) => (p === 1 ? res.posts : [...prev, ...res.posts]));
        setHasMore(!!res.has_more);
        setHasAlerts(!!res.has_alerts);
        setPage(p);
      })
      .catch(() => setError(true))
      .finally(() => setBusy(false));
  };

  useEffect(() => { load(1); }, []);

  return (
    <div className="feed-section">
      <div className="gs-container" style={{ maxWidth: 680 }}>
        <h1 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Sparkles size={22} /> My Matches
        </h1>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          Every Job Board post that matches one of your saved alerts, newest first.{' '}
          <Link to="/tachlis">Browse the full board</Link> or adjust your alerts from{' '}
          <Link to="/alerts">My Alerts</Link>.
        </p>

        {loading && <div className="gs-loading"><div className="gs-spinner" /> Loading…</div>}
        {error && <div className="gs-error-box">Couldn't load your matches right now.</div>}

        {!loading && !error && !hasAlerts && (
          <div className="gs-empty">
            <div className="gs-empty-icon"><Bell size={26} /></div>
            <p>You don't have any Job Board alerts saved yet.</p>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>
              Go to the <Link to="/tachlis">Job Board</Link>, set the filters you care about
              (category, location, remote, pay…), and click "Get Alerts" -- this page will
              fill in with everything that matches.
            </p>
          </div>
        )}

        {!loading && !error && hasAlerts && posts.length === 0 && (
          <div className="gs-empty">
            <div className="gs-empty-icon"><Briefcase size={26} /></div>
            <p>Nothing matches your saved alerts right now. Check back soon!</p>
          </div>
        )}

        {posts.map((post) => (
          <div key={post.id}>
            {post.matched_alerts?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '0 0 -6px' }}>
                {post.matched_alerts.map((label, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: 11, fontWeight: 600, color: 'var(--accent)',
                      background: 'var(--accent-soft, rgba(99,102,241,0.12))',
                      borderRadius: 999, padding: '2px 9px',
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                    }}
                  >
                    <Bell size={10} /> Matches "{label}"
                  </span>
                ))}
              </div>
            )}
            <PostCard post={post} />
          </div>
        ))}

        {!loading && !error && hasMore && (
          <div style={{ textAlign: 'center', paddingTop: 8, paddingBottom: 24 }}>
            <button
              className="gs-btn gs-btn-outline"
              onClick={() => load(page + 1)}
              disabled={loadingMore}
            >
              {loadingMore ? 'Loading…' : 'Load more'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
