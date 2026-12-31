export type DirectFileStatus =
  | 'queued'
  | 'uploading'
  | 'paused'
  | 'completed'
  | 'failed';

export interface DirectUploadFileItem {
  clientFileId: string;
  serverFileId: string | null;
  file: File;
  name: string;
  mimeType: string;
  size: number;
  bytesUploaded: number;
  status: DirectFileStatus;
  photoId: string | null;
  errorMessage: string | null;
  attempts: number;
}

export interface CreateBatchResponse {
  success?: boolean;
  batch_id: string;
  upload_token: string;
  expires_at: string;
  chunk_size?: number;
  concurrency?: number;
  files: Array<{
    id: string;
    client_file_id: string;
    file_size?: number;
  }>;
  error?: string;
}

export interface UploadChunkResponse {
  success?: boolean;
  status: 'uploading' | 'offset_required' | 'completed';
  bytes_uploaded?: number;
  photo_id?: string | null;
  error?: string;
  message?: string;
}

export interface BatchStatusResponse {
  success?: boolean;
  batch_id: string;
  status: string;
  expires_at?: string;
  files: Array<{
    id: string;
    client_file_id: string;
    original_filename: string;
    file_size: number;
    bytes_uploaded: number;
    status: string;
    photo_id?: string | null;
    error_message?: string | null;
  }>;
  error?: string;
}

export interface PersistedUploadSession {
  batchId: string;
  uploadToken: string;
  expiresAt: string;
  guestName: string;
  categoryId: string;
  chunkSize: number;
  files: Array<{
    clientFileId: string;
    serverFileId: string;
    name: string;
    size: number;
    mimeType: string;
    status: DirectFileStatus;
  }>;
}

export interface QueueSnapshot {
  batchId: string | null;
  expiresAt: string | null;
  chunkSize: number;
  isRunning: boolean;
  isPaused: boolean;
  totalFiles: number;
  completedFiles: number;
  failedFiles: number;
  activeFiles: DirectUploadFileItem[];
  totalBytes: number;
  uploadedBytes: number;
  overallPercent: number;
  speedBytesPerSec: number | null;
  etaSeconds: number | null;
  files: DirectUploadFileItem[];
  fatalError: string | null;
}

export const DEFAULT_CHUNK_SIZE = 8 * 1024 * 1024; // 8 MiB
export const MAX_CONCURRENCY = 3;
export const CHUNK_ALIGNMENT = 256 * 1024; // 256 KiB
const MAX_RETRIES_PER_CHUNK = 5;
const MAX_NON_PROGRESS_ATTEMPTS = 3;
const SESSION_STORAGE_KEY = 'ss_direct_upload_session_v1';

class PermanentUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PermanentUploadError';
  }
}

export function alignChunkSize(size: number): number {
  if (size < CHUNK_ALIGNMENT) return CHUNK_ALIGNMENT;
  return Math.floor(size / CHUNK_ALIGNMENT) * CHUNK_ALIGNMENT;
}

function parseRetryAfterMs(header: string | null): number | null {
  if (!header) return null;
  const seconds = Number(header.trim());
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, 30_000);
  }
  const dateMs = Date.parse(header);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, Math.min(dateMs - Date.now(), 30_000));
  }
  return null;
}

function computeBackoffMs(attempt: number, retryAfterMs: number | null): number {
  if (retryAfterMs !== null) return retryAfterMs;
  const base = Math.min(800 * Math.pow(2, attempt - 1), 15_000);
  const jitter = Math.random() * 400;
  return Math.round(base + jitter);
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    const timer = globalThis.setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        globalThis.clearTimeout(timer);
        resolve();
      },
      { once: true }
    );
  });
}

function isPermanentHttpStatus(status: number): boolean {
  return status === 400 || status === 401 || status === 403 || status === 404 || status === 410 || status === 413 || status === 422;
}

export function savePendingUploadSession(session: PersistedUploadSession): void {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPendingUploadSession(): PersistedUploadSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedUploadSession;
    if (!parsed?.batchId || !parsed?.uploadToken || !Array.isArray(parsed.files)) {
      return null;
    }
    if (parsed.expiresAt && Date.parse(parsed.expiresAt) <= Date.now()) {
      clearPendingUploadSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingUploadSession(): void {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export interface DirectUploadQueueConfig {
  baseUrl: string;
  anonKey: string;
  fetchImpl?: typeof fetch;
  onUpdate: (snapshot: QueueSnapshot) => void;
  /** Optional override for tests */
  backoffMultiplier?: number;
}

export class DirectUploadQueue {
  private readonly baseUrl: string;
  private readonly anonKey: string;
  private readonly fetchImpl: typeof fetch;
  private readonly onUpdate: (snapshot: QueueSnapshot) => void;
  private readonly backoffMultiplier: number;

  private batchId: string | null = null;
  private uploadToken: string | null = null;
  private expiresAt: string | null = null;
  private chunkSize: number = DEFAULT_CHUNK_SIZE;
  private maxConcurrency: number = MAX_CONCURRENCY;
  private guestName = '';
  private categoryId = '';

  private files: DirectUploadFileItem[] = [];
  private activeIds: Set<string> = new Set();
  private isRunning = false;
  private isPaused = false;
  private fatalError: string | null = null;
  private abortController: AbortController | null = null;

  // Rolling throughput estimator
  private speedSamples: Array<{ ts: number; bytes: number }> = [];

  constructor(config: DirectUploadQueueConfig) {
    this.baseUrl = `${config.baseUrl.replace(/\/$/, '')}/functions/v1/upload-direct-photos`;
    this.anonKey = config.anonKey;
    this.fetchImpl = config.fetchImpl ?? fetch.bind(globalThis);
    this.onUpdate = config.onUpdate;
    this.backoffMultiplier = config.backoffMultiplier ?? 1;
  }

  private getSnapshot(): QueueSnapshot {
    const totalBytes = this.files.reduce((sum, f) => sum + f.size, 0);
    const uploadedBytes = this.files.reduce(
      (sum, f) => sum + Math.min(f.bytesUploaded, f.size),
      0
    );
    const completedFiles = this.files.filter((f) => f.status === 'completed').length;
    const failedFiles = this.files.filter((f) => f.status === 'failed').length;
    const activeFiles = this.files.filter((f) => this.activeIds.has(f.clientFileId));
    const overallPercent =
      totalBytes > 0
        ? Math.min(100, Math.round((uploadedBytes / totalBytes) * 100))
        : completedFiles === this.files.length && this.files.length > 0
          ? 100
          : 0;

    // Estimate speed over recent samples (last 10 seconds)
    const now = Date.now();
    this.speedSamples = this.speedSamples.filter((s) => now - s.ts <= 12_000);
    let speedBytesPerSec: number | null = null;
    if (this.speedSamples.length >= 2 && this.isRunning && !this.isPaused) {
      const first = this.speedSamples[0];
      const last = this.speedSamples[this.speedSamples.length - 1];
      const dtSec = (last.ts - first.ts) / 1000;
      const dBytes = last.bytes - first.bytes;
      if (dtSec > 0.5 && dBytes > 0) {
        speedBytesPerSec = dBytes / dtSec;
      }
    }

    const remainingBytes = Math.max(0, totalBytes - uploadedBytes);
    const etaSeconds =
      speedBytesPerSec && speedBytesPerSec > 0 && remainingBytes > 0
        ? Math.ceil(remainingBytes / speedBytesPerSec)
        : null;

    return {
      batchId: this.batchId,
      expiresAt: this.expiresAt,
      chunkSize: this.chunkSize,
      isRunning: this.isRunning,
      isPaused: this.isPaused,
      totalFiles: this.files.length,
      completedFiles,
      failedFiles,
      activeFiles,
      totalBytes,
      uploadedBytes,
      overallPercent,
      speedBytesPerSec,
      etaSeconds,
      files: this.files.map((f) => ({ ...f })),
      fatalError: this.fatalError,
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.onUpdate(snap);
    this.persistSession();
  }

  private persistSession(): void {
    if (!this.batchId || !this.uploadToken) return;
    const allDone =
      this.files.length > 0 && this.files.every((f) => f.status === 'completed');
    if (allDone) {
      clearPendingUploadSession();
      return;
    }
    savePendingUploadSession({
      batchId: this.batchId,
      uploadToken: this.uploadToken,
      expiresAt: this.expiresAt || '',
      guestName: this.guestName,
      categoryId: this.categoryId,
      chunkSize: this.chunkSize,
      files: this.files
        .filter((f) => f.serverFileId !== null)
        .map((f) => ({
          clientFileId: f.clientFileId,
          serverFileId: f.serverFileId!,
          name: f.name,
          size: f.size,
          mimeType: f.mimeType,
          status: f.status,
        })),
    });
  }

  private recordThroughputSample(): void {
    const uploadedBytes = this.files.reduce(
      (sum, f) => sum + Math.min(f.bytesUploaded, f.size),
      0
    );
    this.speedSamples.push({ ts: Date.now(), bytes: uploadedBytes });
  }

  async createAndStart(
    name: string,
    categoryId: string,
    items: Array<{ clientFileId: string; file: File; mimeType: string }>
  ): Promise<void> {
    this.guestName = name;
    this.categoryId = categoryId;
    this.fatalError = null;
    this.isPaused = false;
    this.speedSamples = [];

    this.files = items.map((item) => ({
      clientFileId: item.clientFileId,
      serverFileId: null,
      file: item.file,
      name: item.file.name,
      mimeType: item.mimeType,
      size: item.file.size,
      bytesUploaded: 0,
      status: 'queued',
      photoId: null,
      errorMessage: null,
      attempts: 0,
    }));

    const res = await this.fetchImpl(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: this.anonKey,
        Authorization: `Bearer ${this.anonKey}`,
      },
      body: JSON.stringify({
        action: 'create_batch',
        name,
        category_id: categoryId,
        files: this.files.map((f) => ({
          client_file_id: f.clientFileId,
          name: f.name,
          mime_type: f.mimeType,
          size: f.size,
        })),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as CreateBatchResponse;
    if (!res.ok || !data.batch_id || !data.upload_token) {
      const msg =
        data.error || `Failed to create upload batch (HTTP ${res.status}).`;
      this.fatalError = msg;
      this.emit();
      throw new Error(msg);
    }

    this.batchId = data.batch_id;
    this.uploadToken = data.upload_token;
    this.expiresAt = data.expires_at;
    this.chunkSize = alignChunkSize(data.chunk_size ?? DEFAULT_CHUNK_SIZE);
    this.maxConcurrency = Math.min(
      MAX_CONCURRENCY,
      Math.max(1, data.concurrency ?? MAX_CONCURRENCY)
    );

    // Map server file IDs strictly by client_file_id (never assume ordering)
    const serverMap = new Map<string, string>();
    for (const sf of data.files ?? []) {
      serverMap.set(sf.client_file_id, sf.id);
    }

    for (const f of this.files) {
      const serverId = serverMap.get(f.clientFileId);
      if (serverId) {
        f.serverFileId = serverId;
      } else {
        f.status = 'failed';
        f.errorMessage = 'Server did not register this file in the batch.';
      }
    }

    this.emit();
    await this.runWorkers();
  }

  /**
   * Restores an interrupted batch after matching reselected local files by
   * exact name and byte size (never silently substituting different files).
   */
  async restoreAndResume(
    session: PersistedUploadSession,
    matchedItems: Array<{
      clientFileId: string;
      serverFileId: string;
      file: File;
      mimeType: string;
    }>
  ): Promise<void> {
    this.batchId = session.batchId;
    this.uploadToken = session.uploadToken;
    this.expiresAt = session.expiresAt;
    this.guestName = session.guestName;
    this.categoryId = session.categoryId;
    this.chunkSize = alignChunkSize(session.chunkSize || DEFAULT_CHUNK_SIZE);
    this.fatalError = null;
    this.isPaused = false;
    this.speedSamples = [];

    this.files = matchedItems.map((m) => ({
      clientFileId: m.clientFileId,
      serverFileId: m.serverFileId,
      file: m.file,
      name: m.file.name,
      mimeType: m.mimeType,
      size: m.file.size,
      bytesUploaded: 0,
      status: 'queued',
      photoId: null,
      errorMessage: null,
      attempts: 0,
    }));

    await this.reconcileStatus();
    await this.runWorkers();
  }

  async reconcileStatus(): Promise<void> {
    if (!this.batchId || !this.uploadToken) return;

    try {
      const res = await this.fetchImpl(this.baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: this.anonKey,
          Authorization: `Bearer ${this.anonKey}`,
          'x-upload-token': this.uploadToken,
        },
        body: JSON.stringify({
          action: 'get_status',
          batch_id: this.batchId,
        }),
      });

      if (res.status === 401 || res.status === 403 || res.status === 410) {
        this.fatalError =
          'Your upload session has expired. Please start a new upload batch.';
        clearPendingUploadSession();
        this.emit();
        return;
      }

      if (!res.ok) return;
      const data = (await res.json()) as BatchStatusResponse;
      if (!Array.isArray(data.files)) return;

      const byClientId = new Map(
        data.files.map((sf) => [sf.client_file_id, sf])
      );

      for (const local of this.files) {
        const remote = byClientId.get(local.clientFileId);
        if (!remote) continue;
        local.serverFileId = remote.id;
        if (remote.status === 'completed') {
          local.status = 'completed';
          local.bytesUploaded = local.size;
          local.photoId = remote.photo_id ?? local.photoId;
          local.errorMessage = null;
        } else if (typeof remote.bytes_uploaded === 'number') {
          local.bytesUploaded = Math.max(0, remote.bytes_uploaded);
          if (local.status === 'failed' && !remote.error_message) {
            local.status = 'queued';
            local.errorMessage = null;
          }
        }
      }
      this.emit();
    } catch {
      // Transient reconciliation failure — caller will retry on next action
    }
  }

  pause(): void {
    if (!this.isRunning) return;
    this.isPaused = true;
    this.emit();
  }

  async resume(): Promise<void> {
    if (this.fatalError) return;
    this.isPaused = false;
    await this.reconcileStatus();
    for (const f of this.files) {
      if (f.status === 'paused') {
        f.status = 'queued';
      }
    }
    this.emit();
    if (!this.isRunning) {
      await this.runWorkers();
    }
  }

  async retryFailed(): Promise<void> {
    if (this.fatalError) return;
    let hasRetry = false;
    for (const f of this.files) {
      if (f.status === 'failed' && f.serverFileId) {
        f.status = 'queued';
        f.errorMessage = null;
        f.attempts = 0;
        hasRetry = true;
      }
    }
    if (!hasRetry) return;
    this.isPaused = false;
    await this.reconcileStatus();
    this.emit();
    if (!this.isRunning) {
      await this.runWorkers();
    }
  }

  cancel(): void {
    this.isPaused = true;
    this.abortController?.abort();
    this.isRunning = false;
    this.activeIds.clear();
    this.emit();
  }

  private async runWorkers(): Promise<void> {
    if (this.isRunning) return;
    this.isRunning = true;
    this.abortController = new AbortController();
    this.emit();

    const getNextQueued = (): DirectUploadFileItem | null => {
      if (this.isPaused || this.fatalError) return null;
      const next = this.files.find(
        (f) => f.status === 'queued' && f.serverFileId !== null
      );
      if (next) {
        next.status = 'uploading';
        this.activeIds.add(next.clientFileId);
        return next;
      }
      return null;
    };

    const worker = async () => {
      while (!this.isPaused && !this.fatalError) {
        const item = getNextQueued();
        if (!item) break;
        this.emit();
        await this.uploadSingleFile(item, this.abortController!.signal);
        this.activeIds.delete(item.clientFileId);
        this.emit();
      }
    };

    await Promise.all(
      Array.from({ length: this.maxConcurrency }, () => worker())
    );

    this.isRunning = false;
    this.emit();
  }

  private async uploadSingleFile(
    item: DirectUploadFileItem,
    signal: AbortSignal
  ): Promise<void> {
    if (!this.batchId || !this.uploadToken || !item.serverFileId) {
      item.status = 'failed';
      item.errorMessage = 'Missing batch session information.';
      return;
    }

    let offset = item.bytesUploaded;
    let nonProgressCount = 0;

    while (item.status !== 'completed') {
      if (this.isPaused || signal.aborted) {
        item.status = 'paused';
        return;
      }

      const end = Math.min(offset + this.chunkSize, item.size);
      const chunkBlob = item.file.slice(offset, end);

      let retries = 0;
      let chunkHandled = false;

      while (!chunkHandled) {
        if (this.isPaused || signal.aborted) {
          item.status = 'paused';
          return;
        }

        try {
          const res = await this.fetchImpl(this.baseUrl, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/octet-stream',
              apikey: this.anonKey,
              Authorization: `Bearer ${this.anonKey}`,
              'x-upload-token': this.uploadToken,
              'x-batch-id': this.batchId,
              'x-file-id': item.serverFileId,
              'x-upload-offset': String(offset),
            },
            body: chunkBlob,
            signal,
          });

          if (res.status === 401 || res.status === 403 || res.status === 410) {
            const errBody = (await res.json().catch(() => ({}))) as {
              error?: string;
            };
            const msg =
              errBody.error ||
              'Upload session expired or Google Drive authorization changed.';
            this.fatalError = msg;
            item.status = 'failed';
            item.errorMessage = msg;
            return;
          }

          if (!res.ok) {
            const errBody = (await res.json().catch(() => ({}))) as {
              error?: string;
              message?: string;
            };
            const msg =
              errBody.error ||
              errBody.message ||
              `Upload chunk failed (HTTP ${res.status}).`;

            if (isPermanentHttpStatus(res.status)) {
              throw new PermanentUploadError(msg);
            }

            // Retryable: 429, 5xx, 409 conflict
            retries += 1;
            item.attempts += 1;
            if (retries > MAX_RETRIES_PER_CHUNK) {
              throw new PermanentUploadError(msg);
            }
            const retryAfterMs = parseRetryAfterMs(
              res.headers.get('Retry-After')
            );
            await sleep(
              computeBackoffMs(retries, retryAfterMs) * this.backoffMultiplier,
              signal
            );
            continue;
          }

          const payload = (await res.json()) as UploadChunkResponse;

          if (payload.status === 'completed') {
            item.bytesUploaded = item.size;
            item.status = 'completed';
            item.photoId = payload.photo_id ?? item.photoId;
            item.errorMessage = null;
            this.recordThroughputSample();
            this.emit();
            return;
          }

          if (payload.status === 'offset_required') {
            const serverOffset =
              typeof payload.bytes_uploaded === 'number'
                ? Math.max(0, payload.bytes_uploaded)
                : 0;
            if (serverOffset === offset) {
              nonProgressCount += 1;
              if (nonProgressCount >= MAX_NON_PROGRESS_ATTEMPTS) {
                throw new PermanentUploadError(
                  'Upload offset did not advance after repeated attempts.'
                );
              }
            } else {
              nonProgressCount = 0;
            }
            offset = serverOffset;
            item.bytesUploaded = serverOffset;
            this.emit();
            chunkHandled = true;
            continue;
          }

          if (payload.status === 'uploading') {
            const nextOffset =
              typeof payload.bytes_uploaded === 'number'
                ? Math.max(0, payload.bytes_uploaded)
                : end;
            if (nextOffset <= offset) {
              nonProgressCount += 1;
              if (nonProgressCount >= MAX_NON_PROGRESS_ATTEMPTS) {
                throw new PermanentUploadError(
                  'Upload progress stalled repeatedly. Please retry this photograph.'
                );
              }
            } else {
              nonProgressCount = 0;
            }
            offset = nextOffset;
            item.bytesUploaded = nextOffset;
            this.recordThroughputSample();
            this.emit();
            chunkHandled = true;
            continue;
          }

          throw new PermanentUploadError(
            'Received an unexpected upload response from the server.'
          );
        } catch (err) {
          if (err instanceof PermanentUploadError) {
            item.status = 'failed';
            item.errorMessage = err.message;
            return;
          }
          if (signal.aborted || this.isPaused) {
            item.status = 'paused';
            return;
          }
          retries += 1;
          item.attempts += 1;
          if (retries > MAX_RETRIES_PER_CHUNK) {
            // Reconcile once in case the final chunk actually completed server-side
            await this.reconcileStatus();
            if ((item.status as DirectFileStatus) === 'completed') return;
            item.status = 'failed';
            item.errorMessage =
              err instanceof Error
                ? err.message
                : 'Network error while uploading chunk.';
            return;
          }
          await sleep(
            computeBackoffMs(retries, null) * this.backoffMultiplier,
            signal
          );
        }
      }
    }
  }
}
