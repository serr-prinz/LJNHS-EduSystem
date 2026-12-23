import { useEffect, useState } from 'react';

import { apiPost } from '@/lib/api';
import { roleOf } from '@/lib/session';
import { buildChanges, labelFor } from '@/lib/metrics';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import { toast } from '@/components/liquid-glass/glass-toast';

const ENROLMENT_KEYS = ['enrollee', 'transferredIn', 'transferredOut', 'balikAral', 'repeaters', 'retained', 'sardos'];
const PERSONNEL_KEYS = ['teachers', 'nonTeaching', 'staff'];
const ALL_KEYS = [...ENROLMENT_KEYS, ...PERSONNEL_KEYS];

function gradeOrder(grade) {
  const digits = String(grade).replace(/[^0-9.]/g, '');
  if (digits === '') return 99;
  const n = Number(digits);
  return Number.isFinite(n) ? n : 99;
}

function gradeLabel(grade) {
  return /^grade/i.test(String(grade)) ? String(grade) : `Grade ${grade}`;
}

// Sections arrive with gradeLevel/maleStudentCount/femaleStudentCount fields; dedupe
// grade+section case-insensitively (Math.max merge, advisers unioned) then sum per grade.
function gradeRows(sections) {
  const byKey = new Map();
  for (const s of sections || []) {
    const grade = s.gradeLevel ?? '';
    const name = s.sectionName ?? '';
    const key = `${String(grade).toLowerCase()}|${String(name).toLowerCase()}`;
    const merged = byKey.get(key);
    if (!merged) {
      byKey.set(key, {
        grade,
        adviserNames: new Set(s.adviserNames || []),
        male: Number(s.maleStudentCount) || 0,
        female: Number(s.femaleStudentCount) || 0,
        total: Number(s.studentCount) || 0,
      });
    } else {
      for (const a of s.adviserNames || []) merged.adviserNames.add(a);
      merged.male = Math.max(merged.male, Number(s.maleStudentCount) || 0);
      merged.female = Math.max(merged.female, Number(s.femaleStudentCount) || 0);
      merged.total = Math.max(merged.total, Number(s.studentCount) || 0);
    }
  }
  const byGrade = new Map();
  for (const s of byKey.values()) {
    if (!byGrade.has(s.grade)) {
      byGrade.set(s.grade, { grade: s.grade, sectionCount: 0, total: 0, male: 0, female: 0 });
    }
    const row = byGrade.get(s.grade);
    row.sectionCount += 1;
    row.total += s.total;
    row.male += s.male;
    row.female += s.female;
  }
  return [...byGrade.values()].sort((a, b) => gradeOrder(a.grade) - gradeOrder(b.grade));
}

function updateLines(update) {
  return Object.entries(update.changes || {}).map(([metric, change]) => (
    `${labelFor(metric)}: ${change.from} → ${change.to}`
  ));
}

function formatDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value ?? '') : d.toLocaleString();
}

export function DashboardView({ user }) {
  const isAdmin = roleOf(user).isAdminLevel;
  const [metrics, setMetrics] = useState({});
  const [updates, setUpdates] = useState([]);
  const [sections, setSections] = useState([]);
  const [editValues, setEditValues] = useState(isAdmin ? {} : null);
  const [baseline, setBaseline] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await apiPost({
          action: 'dashboard_updates',
          token: localStorage.getItem('edusystem_token') ?? undefined,
        });
        if (cancelled) return;
        const m = data.metrics || {};
        setMetrics(m);
        setBaseline(m);
        if (isAdmin) {
          setEditValues(Object.fromEntries(ALL_KEYS.map((k) => [k, String(m[k] ?? 0)])));
        }
        setUpdates(data.updates || []);
        const dir = await apiPost({
          action: 'directory',
          token: localStorage.getItem('edusystem_token') ?? undefined,
        });
        if (cancelled) return;
        setSections(dir.dashboard?.sections || []);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load the dashboard.');
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleEdit(key, value) {
    setEditValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    const clamped = {};
    for (const key of ALL_KEYS) clamped[key] = Math.max(0, Number(editValues[key]) || 0);
    const changes = buildChanges(clamped, baseline);
    if (Object.keys(changes).length === 0) {
      toast('No changes to save.');
      return;
    }
    setSaving(true);
    try {
      await apiPost({
        action: 'save_dashboard_update',
        token: localStorage.getItem('edusystem_token') ?? undefined,
        metrics: clamped,
        changes,
      });
      toast('Metrics saved.');
      setMetrics(clamped);
      setBaseline(clamped);
      setEditValues((prev) => Object.fromEntries(Object.entries(prev).map(([k, v]) => [k, String(clamped[k])])));
    } catch (err) {
      toast(err.message || 'Could not save metrics.');
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <section className="view dashboard-view">
        <GlassCard className="p-6">
          <p className="muted">{error}</p>
        </GlassCard>
      </section>
    );
  }

  const rows = gradeRows(sections);
  // Backend returns updates newest-first already.
  const recentUpdates = updates.slice(0, 8).map((u) => ({ ...u, lines: updateLines(u) }));

  const metricCard = (key) => {
    const hasChange = isAdmin && editValues !== null && Number(editValues[key]) !== Number(baseline[key] ?? 0);
    return (
      <GlassCard
        key={key}
        className={`metric-edit-card p-4 flex flex-col gap-2 ${hasChange ? 'has-change' : ''}`}
      >
        <span className="text-sm text-neutral-600 dark:text-neutral-300">{labelFor(key)}</span>
        <span className="metric-num text-3xl font-semibold">{Number(metrics[key] ?? 0).toLocaleString()}</span>
        {isAdmin && (
          <input
            type="number"
            min="0"
            className="metric-edit-input rounded-lg border border-black/10 bg-white/60 px-2 py-1 text-sm dark:border-white/15 dark:bg-white/10"
            data-key={key}
            aria-label={labelFor(key)}
            value={editValues[key] ?? ''}
            onChange={(e) => handleEdit(key, e.target.value)}
          />
        )}
      </GlassCard>
    );
  };

  return (
    <section className="view dashboard-view flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2>Dashboard</h2>
        {isAdmin && (
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold">Edit Metrics</h3>
            <GlassButton className="save-metrics-btn" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </GlassButton>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide opacity-70">Enrolment</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {ENROLMENT_KEYS.map(metricCard)}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide opacity-70">Personnel</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {PERSONNEL_KEYS.map(metricCard)}
        </div>
      </div>

      <GlassCard className="p-6">
        <h3 className="mb-3 text-base font-semibold">Sections</h3>
        <table className="sections-table w-full text-sm">
          <thead>
            <tr className="text-left opacity-70">
              <th className="py-1 pr-4">Grade</th>
              <th className="py-1 pr-4">Sections</th>
              <th className="py-1 pr-4">Students</th>
              <th className="py-1 pr-4">Male</th>
              <th className="py-1 pr-4">Female</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-2 opacity-70">
                  No sections found yet.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.grade} className="border-t border-black/5 dark:border-white/10">
                  <td className="py-2 pr-4">{gradeLabel(r.grade)}</td>
                  <td className="py-2 pr-4">{r.sectionCount}</td>
                  <td className="py-2 pr-4">{r.total.toLocaleString()}</td>
                  <td className="py-2 pr-4">{r.male.toLocaleString()}</td>
                  <td className="py-2 pr-4">{r.female.toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="mb-3 text-base font-semibold">Recent Updates</h3>
        <ul className="updates-list flex list-none flex-col gap-2 text-sm">
          {recentUpdates.length === 0 ? (
            <li className="opacity-70">No metric updates recorded yet.</li>
          ) : (
            recentUpdates.map((u, i) => (
              <li key={u.updatedAt || i} className="flex flex-col rounded-lg border border-black/5 p-2 dark:border-white/10">
                <span className="font-semibold">
                  {u.updatedBy}
                  <span className="ml-2 font-normal opacity-70">{formatDate(u.updatedAt)}</span>
                </span>
                {u.lines.map((line, j) => (
                  <span key={j}>{line}</span>
                ))}
              </li>
            ))
          )}
        </ul>
      </GlassCard>
    </section>
  );
}

export default DashboardView;
