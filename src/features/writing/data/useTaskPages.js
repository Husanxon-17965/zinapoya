// Paged task titles from the writing bank (Writing home and Samples).
import { useEffect, useState } from 'react';

const PAGE = 20; // titles per page; "Show more" asks the database for the next page
const source = () => import('./bankSource.js');

/**
 * The task list: titles come from the database a page at a time (search runs on the server), then the
 * hand-made tasks follow at the end. Nothing heavy is downloaded until a task is opened.
 */
export function useTaskPages(group, q, exclude) {
  const [state, setState] = useState({ rows: [], total: 0, loading: true, error: '', page: 1 });
  const [nonce, setNonce] = useState(0);
  const excludeKey = exclude.join(',');
  useEffect(() => {
    let alive = true;
    setState({ rows: [], total: 0, loading: true, error: '', page: 1 });
    source()
      .then((m) => m.fetchPage(group, { q, from: 0, to: PAGE - 1, exclude }))
      .then((r) => alive && setState({ rows: r.rows, total: r.total, loading: false, error: '', page: 1 }))
      .catch((e) => alive && setState({ rows: [], total: 0, loading: false, error: e.message, page: 1 }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group, q, excludeKey, nonce]);

  const more = () => {
    setState((s) => ({ ...s, loading: true }));
    const from = state.rows.length;
    source()
      .then((m) => m.fetchPage(group, { q, from, to: from + PAGE - 1, exclude }))
      .then((r) => setState((s) => ({ ...s, rows: [...s.rows, ...r.rows], total: r.total, loading: false, page: s.page + 1 })))
      .catch((e) => setState((s) => ({ ...s, loading: false, error: e.message })));
  };
  return { ...state, more, retry: () => setNonce((n) => n + 1) };
}

export function useCounts() {
  const [counts, setCounts] = useState(null);
  useEffect(() => {
    let alive = true;
    source()
      .then((m) => m.fetchCounts())
      .then((c) => alive && setCounts(c))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return counts;
}

