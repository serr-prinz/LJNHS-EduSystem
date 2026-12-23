import { useMemo, useState } from 'react';

import { gradeLabel, gradeOrder } from '@/lib/directory';
import {
  GlassAccordion,
  GlassAccordionList,
  GlassAccordionItem,
  GlassAccordionTrigger,
  GlassAccordionContent,
} from '@/components/liquid-glass/glass-accordion';
import { GlassInput } from '@/components/liquid-glass/glass-input';

function sexRank(sex) {
  const value = String(sex || '').trim().toLowerCase();
  if (value === 'male' || value === 'm') return 0;
  if (value === 'female' || value === 'f') return 1;
  return 2;
}

export function StudentsView({ students = [] }) {
  const [grade, setGrade] = useState('');
  const [query, setQuery] = useState('');

  const grades = useMemo(() => {
    const set = new Set(
      students.map((s) => String(s.gradeLevel ?? '').trim()).filter(Boolean),
    );
    return [...set].sort((a, b) => gradeOrder(a) - gradeOrder(b));
  }, [students]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return students.filter((s) => {
      if (grade && String(s.gradeLevel ?? '').trim() !== grade) return false;
      if (!needle) return true;
      return [s.name, s.username, s.sectionName]
        .map((v) => String(v ?? '').toLowerCase())
        .some((v) => v.includes(needle));
    });
  }, [students, grade, query]);

  filtered.sort(
    (a, b) =>
      gradeOrder(a.gradeLevel) - gradeOrder(b.gradeLevel) ||
      String(a.sectionName ?? '')
        .trim()
        .localeCompare(String(b.sectionName ?? '').trim(), undefined, { sensitivity: 'base' }) ||
      String(a.name ?? '')
        .trim()
        .localeCompare(String(b.name ?? '').trim(), undefined, { sensitivity: 'base' }),
  );

  const groups = useMemo(() => {
    const map = new Map();
    for (const s of filtered) {
      const g = String(s.gradeLevel ?? '').trim();
      const section = String(s.sectionName ?? '').trim() || 'Unassigned';
      if (!map.has(g)) map.set(g, new Map());
      const sections = map.get(g);
      if (!sections.has(section)) sections.set(section, []);
      sections.get(section).push(s);
    }
    return map;
  }, [filtered]);

  return (
    <section className="view">
      <h2>Students</h2>
      <div className="toolbar">
        <select value={grade} onChange={(e) => setGrade(e.target.value)} aria-label="Filter by grade">
          <option value="">All grades</option>
          {grades.map((g) => (
            <option key={g} value={g}>
              {gradeLabel(g)}
            </option>
          ))}
        </select>
        <GlassInput
          type="search"
          placeholder="Search students"
          aria-label="Search students"
          value={query}
          onValueChange={setQuery}
        />
      </div>

      {filtered.length === 0 ? (
        <p className="muted">No students match your search.</p>
      ) : (
        [...groups.entries()].map(([g, sections]) => (
          <div key={g || 'none'} className="grade-group">
            {!grade && <h3>{g ? gradeLabel(g) : 'No grade'}</h3>}
            <GlassAccordion multiple>
              <GlassAccordionList>
                {[...sections.entries()].map(([section, list]) => (
                  <GlassAccordionItem key={section} value={section}>
                    <GlassAccordionTrigger>
                      {section} ({list.length})
                    </GlassAccordionTrigger>
                    <GlassAccordionContent>
                      <table>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Username</th>
                            <th>Sex</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...list]
                            .sort(
                              (a, b) =>
                                sexRank(a.sex) - sexRank(b.sex) ||
                                String(a.name ?? '')
                                  .trim()
                                  .localeCompare(String(b.name ?? '').trim(), undefined, {
                                    sensitivity: 'base',
                                    numeric: true,
                                  }),
                            )
                            .map((s, i) => (
                              <tr key={s.username || `${section}-${i}`}>
                                <td>{String(s.name ?? '').trim()}</td>
                                <td>{String(s.username ?? '').trim() || '—'}</td>
                                <td>{String(s.sex ?? '').trim() || '—'}</td>
                                <td>{String(s.status ?? '').trim() || 'Enrolled'}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </GlassAccordionContent>
                  </GlassAccordionItem>
                ))}
              </GlassAccordionList>
            </GlassAccordion>
          </div>
        ))
      )}
    </section>
  );
}

export default StudentsView;
