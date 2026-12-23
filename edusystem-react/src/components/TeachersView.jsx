import { useMemo, useState } from 'react';

import { gradeLabel, gradeOrder } from '@/lib/directory';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { GlassBadge } from '@/components/liquid-glass/glass-badge';

function categoryRank(category) {
  return String(category || '').trim().toLowerCase() === 'adviser' ? 0 : 1;
}

export function TeachersView({ teachers = [] }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return teachers;
    return teachers.filter((t) =>
      [t.name, t.username, t.subject, t.role, t.sectionName]
        .map((v) => String(v ?? '').toLowerCase())
        .some((v) => v.includes(needle)),
    );
  }, [teachers, query]);

  const sorted = useMemo(
    () =>
      [...filtered].sort(
        (a, b) =>
          gradeOrder(a.gradeLevel) - gradeOrder(b.gradeLevel) ||
          categoryRank(a.category || a.role) - categoryRank(b.category || b.role) ||
          String(a.name ?? '').trim().localeCompare(String(b.name ?? '').trim(), undefined, { sensitivity: 'base' }),
      ),
    [filtered],
  );

  return (
    <section className="view">
      <h2>Teachers</h2>
      <div className="toolbar">
        <GlassInput
          type="search"
          placeholder="Search teachers"
          aria-label="Search teachers"
          value={query}
          onValueChange={setQuery}
        />
      </div>

      {sorted.length === 0 ? (
        <p className="muted">No teachers match your search.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Category</th>
              <th>Role</th>
              <th>Subject</th>
              <th>Grade</th>
              <th>Section</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((t, i) => {
              const category = String(t.category ?? t.role ?? '').trim() || 'Teacher';
              return (
                <tr key={t.username || `${t.name}-${i}`}>
                  <td>{String(t.name ?? '').trim() || '—'}</td>
                  <td>{String(t.username ?? '').trim() || '—'}</td>
                  <td>
                    <GlassBadge className={category.toLowerCase() === 'adviser' ? 'warn' : ''}>
                      {category}
                    </GlassBadge>
                  </td>
                  <td>{String(t.role ?? '').trim() || '—'}</td>
                  <td>{String(t.subject ?? '').trim() || '—'}</td>
                  <td>{String(t.gradeLevel ?? '').trim() ? gradeLabel(t.gradeLevel) : '—'}</td>
                  <td>{String(t.sectionName ?? '').trim() || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default TeachersView;
