import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  FolderOpen,
  FolderPlus,
  HardDrive,
  Loader2,
  RefreshCw,
  Unlink,
  X,
} from 'lucide-react';
import {
  createDriveDestinationFolder,
  disconnectDriveAccount,
  fetchPickerAccessToken,
  getDriveSettings,
  requestGoogleDriveAuthUrl,
  setDriveDestinationFolder,
  verifyDriveConnection,
  verifyDriveFolder,
  type DriveConnectionSettings,
} from '../../lib/googleDriveApi';
import {
  isGooglePickerEnvConfigured,
  openGoogleDriveFolderPicker,
} from '../../lib/googlePicker';

const DEFAULT_FOLDER_NAME = 'Sambit & Suprabha - Wedding Memories';

export const GoogleDriveSettingsCard: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [settings, setSettings] = useState<DriveConnectionSettings | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Create folder inline form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [folderNameInput, setFolderNameInput] = useState(DEFAULT_FOLDER_NAME);

  // Confirmations
  const [confirmChangeFolder, setConfirmChangeFolder] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const next = await getDriveSettings();
      setSettings(next);
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not load Google Drive connection settings.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  // Handle OAuth callback query parameters (?drive=connected or ?drive=error&reason=...)
  useEffect(() => {
    const driveStatus = searchParams.get('drive');
    if (!driveStatus) return;

    const reason = searchParams.get('reason');
    if (driveStatus === 'connected') {
      setNotice({
        type: 'success',
        text: 'Google Drive connected successfully.',
      });
      void loadSettings();
    } else if (driveStatus === 'error') {
      setNotice({
        type: 'error',
        text: reason
          ? `Google Drive connection failed: ${reason}`
          : 'Google Drive authorization was cancelled or failed.',
      });
    }

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('drive');
    nextParams.delete('reason');
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams, loadSettings]);

  const handleConnect = async () => {
    setBusyAction('connect');
    setNotice(null);
    try {
      const authUrl = await requestGoogleDriveAuthUrl();
      window.location.assign(authUrl);
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not start Google Drive authorization.',
      });
      setBusyAction(null);
    }
  };

  const handleOpenPicker = async () => {
    setConfirmChangeFolder(false);
    if (!isGooglePickerEnvConfigured()) {
      setNotice({
        type: 'error',
        text: 'Google Picker environment variables (VITE_GOOGLE_PICKER_API_KEY / VITE_GOOGLE_PROJECT_NUMBER) are missing.',
      });
      return;
    }

    setBusyAction('picker');
    setNotice(null);
    try {
      // Short-lived token kept strictly in memory
      const pickerToken = await fetchPickerAccessToken();
      const picked = await openGoogleDriveFolderPicker(pickerToken);
      if (!picked) {
        setNotice({
          type: 'info',
          text: 'Folder selection cancelled. Existing destination unchanged.',
        });
        return;
      }

      const updated = await setDriveDestinationFolder(picked.id);
      setSettings((prev) => ({
        ...prev,
        ...updated,
        connected: true,
        folderId: updated.folderId ?? picked.id,
        folderName: updated.folderName ?? picked.name,
      }));
      await loadSettings();
      setNotice({
        type: 'success',
        text: `Destination folder set to "${picked.name}".`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not select Google Drive folder.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = folderNameInput.trim();
    if (!cleanName) {
      setNotice({ type: 'error', text: 'Please enter a folder name.' });
      return;
    }

    setBusyAction('create');
    setNotice(null);
    try {
      await createDriveDestinationFolder(cleanName);
      setShowCreateForm(false);
      await verifyDriveFolder().catch(() => null);
      await loadSettings();
      setNotice({
        type: 'success',
        text: `Created destination folder "${cleanName}".`,
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not create destination folder in Google Drive.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleVerify = async () => {
    setBusyAction('verify');
    setNotice(null);
    try {
      const conn = await verifyDriveConnection();
      let merged = conn;
      if (settings?.folderId || conn.folderId) {
        const folderCheck = await verifyDriveFolder().catch(() => null);
        if (folderCheck) {
          merged = { ...conn, ...folderCheck };
        }
      }
      setSettings((prev) => ({ ...prev, ...merged }));
      setNotice({
        type: 'success',
        text:
          merged.statusMessage ||
          'Google Drive connection and destination folder verified.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Google Drive verification failed. You may need to reconnect.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDisconnect = async () => {
    setBusyAction('disconnect');
    setNotice(null);
    try {
      await disconnectDriveAccount();
      setConfirmDisconnect(false);
      setShowCreateForm(false);
      setConfirmChangeFolder(false);
      await loadSettings();
      setNotice({
        type: 'info',
        text: 'Google Drive disconnected. Existing saved photos remain untouched.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not disconnect Google Drive.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const isBusy = Boolean(busyAction);
  const connected = Boolean(settings?.connected);
  const hasFolder = Boolean(connected && settings?.folderId);
  const isVerifiedReady =
    hasFolder &&
    settings?.connectionVerified === true &&
    settings?.folderVerified === true;

  return (
    <section
      aria-label="Google Drive automatic photo collection"
      className="rounded-2xl border border-[#C5A059]/55 bg-[#FFFDF9] p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C5A059]/60 bg-[#581C2C] text-[#E8C982]">
            <HardDrive size={18} />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-bold text-[#581C2C]">
                Google Drive Auto-Collection
              </h2>
              {!loading && (
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    !connected
                      ? 'border-[#3E2924]/20 bg-[#F5EFE6] text-[#6A4C43]'
                      : isVerifiedReady
                        ? 'border-[#174C43]/40 bg-[#E6F4F1] text-[#174C43]'
                        : 'border-[#E7AC24]/60 bg-[#FFF3CD] text-[#7A5200]'
                  }`}
                >
                  {!connected
                    ? 'Not connected'
                    : hasFolder
                      ? isVerifiedReady
                        ? 'Verified & configured'
                        : 'Configured'
                      : 'Connected'}
                </span>
              )}
            </div>

            {loading ? (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#6A4C43]">
                <Loader2 size={12} className="animate-spin text-[#C5A059]" />
                Checking Google Drive connection...
              </p>
            ) : !connected ? (
              <p className="mt-1 text-xs text-[#6A4C43]">
                Automatically save original photographs shared by your guests
                directly to your Google Drive.
              </p>
            ) : !hasFolder ? (
              <div className="mt-1 space-y-0.5 text-xs text-[#6A4C43]">
                {settings?.email && (
                  <p>
                    Account:{' '}
                    <strong className="text-[#3E2924]">{settings.email}</strong>
                  </p>
                )}
                <p>
                  Select a destination folder to start collecting photographs
                  automatically.
                </p>
              </div>
            ) : (
              <div className="mt-1 space-y-0.5 text-xs text-[#6A4C43]">
                {settings?.email && (
                  <p>
                    Account:{' '}
                    <strong className="text-[#3E2924]">{settings.email}</strong>
                  </p>
                )}
                <p>
                  Destination:{' '}
                  <strong className="text-[#581C2C]">
                    {settings?.folderName || 'Selected Folder'}
                  </strong>
                </p>
                <p>
                  Photographs shared by guests are automatically saved to this
                  folder in their original quality.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Primary Action Buttons */}
        {!loading && (
          <div className="flex flex-wrap items-center gap-2">
            {!connected ? (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleConnect()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#581C2C] px-4 py-2 text-xs font-semibold text-[#FFF6E7] shadow-sm transition hover:bg-[#6D2237] disabled:opacity-60"
              >
                {busyAction === 'connect' ? (
                  <Loader2 size={13} className="animate-spin" />
                ) : (
                  <HardDrive size={13} className="text-[#E8C982]" />
                )}
                Connect Google Drive
              </button>
            ) : !hasFolder ? (
              <>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleOpenPicker()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#581C2C] px-4 py-2 text-xs font-semibold text-[#FFF6E7] transition hover:bg-[#6D2237] disabled:opacity-60"
                >
                  {busyAction === 'picker' ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <FolderOpen size={13} className="text-[#E8C982]" />
                  )}
                  Select Folder
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setShowCreateForm((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059] bg-[#FFF9EF] px-3.5 py-2 text-xs font-semibold text-[#581C2C] hover:bg-[#F5E4CA]/50 disabled:opacity-60"
                >
                  <FolderPlus size={13} />
                  Create Folder
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setConfirmDisconnect(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A82D2D]/35 px-3 py-2 text-xs font-medium text-[#A82D2D] hover:bg-[#FFF5F3] disabled:opacity-60"
                >
                  <Unlink size={12} />
                  Disconnect
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleVerify()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#174C43]/40 bg-[#EFF7F5] px-3 py-2 text-xs font-semibold text-[#174C43] hover:bg-[#E1F1EC] disabled:opacity-60"
                >
                  {busyAction === 'verify' ? (
                    <Loader2 size={12} className="animate-spin" />
                  ) : (
                    <RefreshCw size={12} />
                  )}
                  Verify
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setConfirmChangeFolder(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059] bg-[#FFF9EF] px-3.5 py-2 text-xs font-semibold text-[#581C2C] hover:bg-[#F5E4CA]/50 disabled:opacity-60"
                >
                  <FolderOpen size={13} />
                  Change Folder
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setConfirmDisconnect(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#A82D2D]/35 px-3 py-2 text-xs font-medium text-[#A82D2D] hover:bg-[#FFF5F3] disabled:opacity-60"
                >
                  <Unlink size={12} />
                  Disconnect Google Drive
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Inline Status Notification */}
      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`mt-3 flex items-start justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs ${
            notice.type === 'success'
              ? 'border-[#174C43]/35 bg-[#EFF7F5] text-[#174C43]'
              : notice.type === 'error'
                ? 'border-[#A82D2D]/35 bg-[#FFF5F3] text-[#A82D2D]'
                : 'border-[#C5A059]/50 bg-[#FFF9E6] text-[#7A5200]'
          }`}
        >
          <span className="flex items-start gap-1.5">
            {notice.type === 'success' && (
              <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
            )}
            {notice.text}
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
            className="shrink-0 opacity-70 hover:opacity-100"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Create Folder Inline Form */}
      {showCreateForm && connected && (
        <form
          onSubmit={(e) => void handleCreateFolder(e)}
          className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#C5A059]/45 bg-[#FFF9EF] p-3"
        >
          <input
            type="text"
            value={folderNameInput}
            onChange={(e) => setFolderNameInput(e.target.value)}
            placeholder={DEFAULT_FOLDER_NAME}
            aria-label="New Google Drive folder name"
            className="min-w-[200px] flex-1 rounded-lg border border-[#C5A059]/60 bg-white px-3 py-1.5 text-xs text-[#3E2924] focus:border-[#581C2C] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex items-center gap-1 rounded-lg bg-[#581C2C] px-3.5 py-1.5 text-xs font-semibold text-[#FFF6E7] disabled:opacity-60"
          >
            {busyAction === 'create' && (
              <Loader2 size={12} className="animate-spin" />
            )}
            Create &amp; Use Folder
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm(false)}
            className="rounded-lg border border-[#3E2924]/20 px-3 py-1.5 text-xs text-[#6A4C43]"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Change Folder Confirmation */}
      {confirmChangeFolder && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#E7AC24]/60 bg-[#FFF9E6] px-4 py-3 text-xs text-[#7A5200]">
          <p className="max-w-xl">
            Previously collected photographs will remain in the old folder.
            Existing available photographs and new submissions may be collected
            into the new folder.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleOpenPicker()}
              className="rounded-lg bg-[#581C2C] px-3 py-1.5 font-semibold text-[#FFF6E7]"
            >
              Choose New Folder
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmChangeFolder(false);
                setShowCreateForm(true);
              }}
              className="rounded-lg border border-[#C5A059] bg-white px-3 py-1.5 font-semibold text-[#581C2C]"
            >
              Create New
            </button>
            <button
              type="button"
              onClick={() => setConfirmChangeFolder(false)}
              className="rounded-lg border border-[#3E2924]/20 px-2.5 py-1.5 text-[#6A4C43]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Disconnect Confirmation */}
      {confirmDisconnect && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#A82D2D]/45 bg-[#FFF5F3] px-4 py-3 text-xs text-[#A82D2D]">
          <p className="max-w-xl">
            Disconnecting Google Drive or switching to a different account will
            stop automatic photo collection and may make previously stored
            private photographs unavailable until the original account is
            reconnected. Photographs already saved in your Drive remain
            untouched.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleDisconnect()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#A82D2D] px-3 py-1.5 font-semibold text-[#FFF6E7] disabled:opacity-60"
            >
              {busyAction === 'disconnect' && (
                <Loader2 size={12} className="animate-spin" />
              )}
              Confirm Disconnect
            </button>
            <button
              type="button"
              onClick={() => setConfirmDisconnect(false)}
              className="rounded-lg border border-[#3E2924]/20 bg-white px-3 py-1.5 text-[#6A4C43]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
