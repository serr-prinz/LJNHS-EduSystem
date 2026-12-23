import { apiPost } from '@/lib/api';

export function formatDriveDate(v) {
  const s = String(v ?? '').trim();
  if (!s) return '—';
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString();
}

export function formatDriveSize(v) {
  if (v === undefined || v === null || v === '') return '—';
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${Math.round(n / (1024 * 1024))} MB`;
}

export async function downloadDriveFile(file) {
  const data = await apiPost({
    action: 'download_drive_file',
    token: localStorage.getItem('edusystem_token') ?? undefined,
    fileId: file.fileId,
  });
  if (data.status === 'error') {
    throw new Error(data.message || 'Download failed.');
  }
  const mimeType = String(data.file?.mimeType ?? '') || 'application/octet-stream';
  const bytes = Uint8Array.from(atob(data.file.base64Data), (c) => c.charCodeAt(0));
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = String(file.name ?? file.fileId ?? 'download');
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function uploadDriveFile(token, file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const comma = result.indexOf(',');
      const base64Data = comma >= 0 ? result.slice(comma + 1) : result;
      apiPost({
        action: 'upload_drive_file',
        token,
        fileName: file.name,
        mimeType: file.type,
        base64Data,
      })
        .then((data) => {
          if (data.status === 'error') {
            throw new Error(data.message || 'Upload failed.');
          }
          resolve(data);
        })
        .catch(reject);
    };
    reader.readAsDataURL(file);
  });
}
