import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const apiPostMock = vi.fn();

vi.mock('@/lib/api', () => ({
  apiPost: (...args) => apiPostMock(...args),
  onSessionExpired: vi.fn(),
  SESSION_EXPIRED_MESSAGE: 'Your session has expired. Please sign in again.',
}));

const { formatDriveDate, formatDriveSize, downloadDriveFile, uploadDriveFile } =
  await import('./drive');

describe('formatDriveDate', () => {
  it('formats a valid date string', () => {
    const out = formatDriveDate('2026-01-02T03:04:05.000Z');
    expect(out).not.toBe('—');
    expect(out.length).toBeGreaterThan(0);
  });

  it('returns "—" for missing or invalid values', () => {
    expect(formatDriveDate(undefined)).toBe('—');
    expect(formatDriveDate(null)).toBe('—');
    expect(formatDriveDate('')).toBe('—');
    expect(formatDriveDate('not a date')).toBe('—');
  });
});

describe('formatDriveSize', () => {
  it('formats bytes under 1 KB as B', () => {
    expect(formatDriveSize(512)).toBe('512 B');
  });

  it('formats KB', () => {
    expect(formatDriveSize(2048)).toBe('2 KB');
  });

  it('formats MB', () => {
    expect(formatDriveSize(3 * 1024 * 1024)).toBe('3 MB');
  });

  it('returns "—" for missing values', () => {
    expect(formatDriveSize(undefined)).toBe('—');
    expect(formatDriveSize(null)).toBe('—');
  });
});

describe('downloadDriveFile', () => {
  let createObjectURL;
  let revokeObjectURL;
  let revokeCalls;
  let clicked;
  let clickSpy;

  beforeEach(() => {
    vi.useFakeTimers();
    revokeCalls = [];
    clicked = [];
    createObjectURL = vi.fn(() => 'blob:mock-url');
    revokeObjectURL = vi.fn((url) => revokeCalls.push(url));
    vi.stubGlobal('URL', {
      createObjectURL,
      revokeObjectURL,
    });
    clickSpy = vi.spyOn(window.HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      clicked.push(this);
    });
    apiPostMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    clickSpy.mockRestore();
  });

  it('POSTs the download action and triggers an anchor click with the right blob type', async () => {
    const base64Data = btoa('hello world');
    apiPostMock.mockResolvedValueOnce({
      status: 'success',
      file: { mimeType: 'text/plain', base64Data },
    });

    await downloadDriveFile({ fileId: 'abc123' });

    expect(apiPostMock).toHaveBeenCalledTimes(1);
    expect(apiPostMock).toHaveBeenCalledWith({
      action: 'download_drive_file',
      token: undefined,
      fileId: 'abc123',
    });
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob).toBeInstanceOf(window.Blob);
    expect(blob.type).toBe('text/plain');
    expect(clicked.length).toBe(1);
    expect(clicked[0].download).toBe('abc123');
  });

  it('defaults the blob type to application/octet-stream when the response has no mimeType', async () => {
    apiPostMock.mockResolvedValueOnce({
      status: 'success',
      file: { base64Data: btoa('x') },
    });

    await downloadDriveFile({ fileId: 'f1' });

    const blob = createObjectURL.mock.calls[0][0];
    expect(blob.type).toBe('application/octet-stream');
  });

  it('revokes the object URL after 10 seconds', async () => {
    apiPostMock.mockResolvedValueOnce({
      status: 'success',
      file: { mimeType: 'text/plain', base64Data: btoa('x') },
    });

    await downloadDriveFile({ fileId: 'f2' });

    expect(revokeCalls).toEqual([]);
    vi.advanceTimersByTime(10_000);
    expect(revokeCalls).toEqual(['blob:mock-url']);
  });

  it('throws the API error message when the response reports an error', async () => {
    apiPostMock.mockResolvedValueOnce({ status: 'error', message: 'File not found.' });

    await expect(downloadDriveFile({ fileId: 'missing' })).rejects.toThrow('File not found.');
    expect(createObjectURL).not.toHaveBeenCalled();
  });
});

describe('uploadDriveFile', () => {
  beforeEach(() => {
    apiPostMock.mockReset();
  });

  function stubFileReader(result) {
    class FakeFileReader {
      readAsDataURL(file) {
        this.onload();
      }
    }
    const instances = [];
    vi.stubGlobal(
      'FileReader',
      class extends FakeFileReader {
        constructor() {
          super();
          instances.push(this);
          this.result = result;
        }
      },
    );
    return instances;
  }

  it('sends the base64 suffix after the comma', async () => {
    stubFileReader('data:text/plain;base64,aGVsbG8=');
    apiPostMock.mockResolvedValueOnce({ status: 'success' });

    const file = { name: 'notes.txt', type: 'text/plain' };
    await uploadDriveFile('tok123', file);

    expect(apiPostMock).toHaveBeenCalledTimes(1);
    expect(apiPostMock).toHaveBeenCalledWith({
      action: 'upload_drive_file',
      token: 'tok123',
      fileName: 'notes.txt',
      mimeType: 'text/plain',
      base64Data: 'aGVsbG8=',
    });
  });

  it('throws the API error message when the upload fails', async () => {
    stubFileReader('data:text/plain;base64,aGVsbG8=');
    apiPostMock.mockResolvedValueOnce({ status: 'error', message: 'Upload rejected.' });

    await expect(
      uploadDriveFile('tok123', { name: 'notes.txt', type: 'text/plain' }),
    ).rejects.toThrow('Upload rejected.');
  });
});
