import { useEffect, useRef, useState } from 'react';

import { apiPost } from '@/lib/api';
import { downloadDriveFile, formatDriveDate, formatDriveSize, uploadDriveFile } from '@/lib/drive';
import { roleOf } from '@/lib/session';
import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import { GlassBadge } from '@/components/liquid-glass/glass-badge';
import { GlassDialog, GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog';
import { toast } from '@/components/liquid-glass/glass-toast';

function fileExtension(name) {
  const dot = String(name ?? '').lastIndexOf('.');
  if (dot < 0 || dot === String(name ?? '').length - 1) return '—';
  return String(name).slice(dot + 1).toUpperCase();
}

export function ReportsFormsView() {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const requestRef = useRef(0);
  const fileInputRef = useRef(null);

  const user = JSON.parse(localStorage.getItem('edusystem_user') ?? '{}');
  const isMainAdmin = roleOf(user).isMainAdmin;

  useEffect(() => {
    const requestId = ++requestRef.current;
    setLoading(true);
    apiPost({ action: 'drive_files', token: localStorage.getItem('edusystem_token') ?? undefined })
      .then((data) => {
        if (requestRef.current !== requestId) return;
        if (data?.status !== 'success' || !Array.isArray(data.files)) {
          throw new Error('Unexpected response from the file list.');
        }
        setFiles(data.files);
        setError('');
      })
      .catch((err) => {
        if (requestRef.current !== requestId) return;
        setFiles([]);
        setError(err.message || 'Failed to load reports and forms.');
      })
      .finally(() => {
        if (requestRef.current === requestId) setLoading(false);
      });
    return () => {
      requestRef.current += 1;
    };
  }, []);

  async function handleDownload(file) {
    setDownloadingId(file.fileId);
    try {
      await downloadDriveFile(file);
      toast(`Downloading "${file.name}".`);
    } catch (err) {
      toast(err.message || 'Download failed.');
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleUpload() {
    if (!selectedFile) return;
    setUploading(true);
    try {
      await uploadDriveFile(localStorage.getItem('edusystem_token'), selectedFile);
      toast.success('Upload complete.');
      setUploadOpen(false);
      setSelectedFile(null);
      const data = await apiPost({ action: 'drive_files', token: localStorage.getItem('edusystem_token') ?? undefined });
      if (data?.status === 'success' && Array.isArray(data.files)) {
        setFiles(data.files);
        setError('');
      }
    } catch (err) {
      toast(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="view reports-forms-view flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2>Reports &amp; Forms</h2>
        {isMainAdmin && (
          <GlassButton onClick={() => setUploadOpen(true)}>Upload</GlassButton>
        )}
      </div>
      {error && <p className="muted">{error}</p>}
      {!error && loading && <p className="muted">Loading reports and forms…</p>}
      {!error && !loading && (
        <GlassCard className="p-4">
          {files.length === 0 ? (
            <p className="muted">No reports or forms found.</p>
          ) : (
            <table className="reports-table w-full text-sm">
              <thead>
                <tr className="text-left opacity-70">
                  <th className="py-1 pr-4">Name</th>
                  <th className="py-1 pr-4">Type</th>
                  <th className="py-1 pr-4">Size</th>
                  <th className="py-1 pr-4">Modified</th>
                  <th className="py-1 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file, i) => (
                  <tr
                    key={file.fileId || `${file.name}-${i}`}
                    className="border-t border-black/5 dark:border-white/10"
                  >
                    <td className="py-2 pr-4">{String(file.name ?? '').trim() || 'Untitled'}</td>
                    <td className="py-2 pr-4">
                      <GlassBadge>{fileExtension(file.name)}</GlassBadge>
                    </td>
                    <td className="py-2 pr-4">{formatDriveSize(file.size)}</td>
                    <td className="py-2 pr-4">{formatDriveDate(file.lastModifiedDateTime)}</td>
                    <td className="py-2 pr-4">
                      <GlassButton
                        size="sm"
                        disabled={downloadingId === file.fileId}
                        onClick={() => handleDownload(file)}
                      >
                        {downloadingId === file.fileId ? 'Downloading…' : 'Download'}
                      </GlassButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </GlassCard>
      )}

      <GlassDialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <GlassDialogContent>
          <GlassDialogTitle>Upload a report or form</GlassDialogTitle>
          <GlassDialogDescription>
            Choose a file to add to the reports and forms folder.
          </GlassDialogDescription>
          <input
            ref={fileInputRef}
            type="file"
            className="w-full rounded-lg border border-black/10 p-2 text-sm dark:border-white/15"
            onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
          />
          <GlassDialogFooter>
            <GlassButton onClick={() => setUploadOpen(false)}>Cancel</GlassButton>
            <GlassButton
              variant="solid"
              material="tinted"
              className="bg-blue-500 text-white"
              disabled={!selectedFile || uploading}
              onClick={handleUpload}
            >
              {uploading ? 'Uploading…' : 'Upload'}
            </GlassButton>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </section>
  );
}

export default ReportsFormsView;
