import { useEffect, useState } from 'react';

import { apiPost } from '@/lib/api';
import { formatDriveDate } from '@/lib/drive';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import { GlassBadge } from '@/components/liquid-glass/glass-badge';

const FALLBACK_FOLDER_URL =
  'https://drive.google.com/embeddedfolderview?id=1BniJpLugmhWJ1mF0wk6eGl50i34E31FT#list';

function gradeNumber(name) {
  const m = String(name ?? '').match(/(?:grade|g)?\s*(\d+)/i);
  return m ? Number(m[1]) : 999;
}

function fileExtension(name) {
  const dot = String(name ?? '').lastIndexOf('.');
  if (dot < 0 || dot === String(name ?? '').length - 1) return '—';
  return String(name).slice(dot + 1).toUpperCase();
}

export function SchoolMaterialsView() {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [useFallback, setUseFallback] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setUseFallback(false);
    setLoading(true);
    apiPost({ action: 'school_material_files', token: localStorage.getItem('edusystem_token') ?? undefined })
      .then((data) => {
        if (cancelled) return;
        if (data?.status !== 'success' || !Array.isArray(data.files)) {
          throw new Error('Unexpected response from the materials folder.');
        }
        const sorted = [...data.files].sort((a, b) => {
          const gn = gradeNumber(a.name) - gradeNumber(b.name);
          if (gn !== 0) return gn;
          return String(a.name ?? '').localeCompare(String(b.name ?? ''));
        });
        setFiles(sorted);
        setError('');
      })
      .catch((err) => {
        if (cancelled) return;
        if (/unknown account action/i.test(err.message || '')) {
          setUseFallback(true);
          setError('');
        } else {
          setFiles([]);
          setError(err.message || 'Failed to load school materials.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="view school-materials-view flex flex-col gap-6">
      <h2>School Materials</h2>
      {useFallback ? (
        <GlassCard className="p-4">
          <iframe
            title="School materials folder"
            src={FALLBACK_FOLDER_URL}
            className="h-[520px] w-full rounded-lg border-0"
          />
        </GlassCard>
      ) : (
        <>
          {error && <p className="muted">{error}</p>}
          {!error && loading && <p className="muted">Loading school materials…</p>}
          {!error && !loading && (
            <GlassCard className="p-4">
              {files.length === 0 ? (
                <p className="muted">No school materials found.</p>
              ) : (
                <table className="materials-table w-full text-sm">
                  <thead>
                    <tr className="text-left opacity-70">
                      <th className="py-1 pr-4">Name</th>
                      <th className="py-1 pr-4">Type</th>
                      <th className="py-1 pr-4">Modified</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((file, i) => (
                      <tr
                        key={file.id || `${file.name}-${i}`}
                        className="border-t border-black/5 dark:border-white/10"
                      >
                        <td className="py-2 pr-4">
                          <a
                            href={file.webUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-black/20 underline-offset-2 hover:decoration-current dark:decoration-white/25"
                          >
                            {String(file.name ?? '').trim() || 'Untitled'}
                          </a>
                        </td>
                        <td className="py-2 pr-4">
                          <GlassBadge>{fileExtension(file.name)}</GlassBadge>
                        </td>
                        <td className="py-2 pr-4">{formatDriveDate(file.lastModifiedDateTime)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </GlassCard>
          )}
        </>
      )}
    </section>
  );
}

export default SchoolMaterialsView;
