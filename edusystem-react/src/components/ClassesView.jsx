import { useMemo } from 'react';

import { gradeLabel } from '@/lib/directory';
import { GlassCard } from '@/components/liquid-glass/glass-card';

export function ClassesView({ sections = [] }) {
  const byGrade = useMemo(() => {
    const map = new Map();
    for (const s of sections) {
      const g = String(s.gradeLevel ?? '').trim() || '—';
      if (!map.has(g)) map.set(g, []);
      map.get(g).push(s);
    }
    for (const list of map.values()) {
      list.sort((a, b) =>
        String(a.sectionName ?? '').trim().localeCompare(String(b.sectionName ?? '').trim(), undefined, { sensitivity: 'base' }),
      );
    }
    return [...map.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));
  }, [sections]);

  if (sections.length === 0) {
    return (
      <section className="view">
        <h2>Classes</h2>
        <p className="muted">No classes found yet.</p>
      </section>
    );
  }

  return (
    <section className="view">
      <h2>Classes</h2>
      {byGrade.map(([g, list]) => (
        <GlassCard key={g} className="grade-card">
          <h3>{g === '—' ? 'No grade' : gradeLabel(g)}</h3>
          <table>
            <thead>
              <tr>
                <th>Section</th>
                <th>Adviser(s)</th>
                <th>Total</th>
                <th>Male</th>
                <th>Female</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s, i) => (
                <tr key={s.sectionName || i}>
                  <td>{String(s.sectionName ?? '').trim() || '—'}</td>
                  <td>{(s.adviserNames || []).join(', ') || '—'}</td>
                  <td>{Number(s.studentCount ?? 0).toLocaleString()}</td>
                  <td>{Number(s.maleStudentCount ?? 0).toLocaleString()}</td>
                  <td>{Number(s.femaleStudentCount ?? 0).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </GlassCard>
      ))}
    </section>
  );
}

export default ClassesView;
