/**
 * Lazily loads the Google Picker API script (`https://apis.google.com/js/api.js`)
 * once and opens a single-folder picker scoped to the short-lived OAuth token
 * returned by the backend.
 *
 * The token is kept strictly in memory and never persisted to storage.
 */

export interface PickedFolder {
  id: string;
  name: string;
}

interface GooglePickerGlobal {
  load: (lib: string, callback: () => void) => void;
}

interface GoogleGlobal {
  picker?: {
    Action: { PICKED: string; CANCEL: string };
    ViewId: { FOLDERS: string };
    DocsViewMode: { LIST: string };
    DocsView: new (viewId?: string) => {
      setIncludeFolders: (val: boolean) => unknown;
      setSelectFolderEnabled: (val: boolean) => unknown;
      setMimeTypes: (mime: string) => unknown;
      setMode: (mode: string) => unknown;
    };
    PickerBuilder: new () => {
      setDeveloperKey: (key: string) => unknown;
      setAppId: (appId: string) => unknown;
      setOAuthToken: (token: string) => unknown;
      setOrigin: (origin: string) => unknown;
      setTitle: (title: string) => unknown;
      addView: (view: unknown) => unknown;
      setCallback: (cb: (data: PickerCallbackData) => void) => unknown;
      build: () => { setVisible: (visible: boolean) => void };
    };
  };
}

interface PickerCallbackData {
  action: string;
  docs?: Array<{ id?: string; name?: string }>;
}

const GAPI_SCRIPT_SRC = 'https://apis.google.com/js/api.js';
let pickerLoadPromise: Promise<void> | null = null;

function ensurePickerLoaded(): Promise<void> {
  if (pickerLoadPromise) return pickerLoadPromise;

  pickerLoadPromise = new Promise<void>((resolve, reject) => {
    const win = window as unknown as {
      gapi?: GooglePickerGlobal;
      google?: GoogleGlobal;
    };

    if (win.google?.picker) {
      resolve();
      return;
    }

    const loadPickerModule = () => {
      if (!win.gapi) {
        pickerLoadPromise = null;
        reject(new Error('Google API loader failed to initialize.'));
        return;
      }
      win.gapi.load('picker', () => {
        if (win.google?.picker) {
          resolve();
        } else {
          pickerLoadPromise = null;
          reject(new Error('Google Picker library failed to load.'));
        }
      });
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${GAPI_SCRIPT_SRC}"]`
    );
    if (existingScript) {
      if (win.gapi) {
        loadPickerModule();
      } else {
        existingScript.addEventListener('load', loadPickerModule, {
          once: true,
        });
        existingScript.addEventListener(
          'error',
          () => {
            pickerLoadPromise = null;
            reject(new Error('Failed to load Google Picker script.'));
          },
          { once: true }
        );
      }
      return;
    }

    const script = document.createElement('script');
    script.src = GAPI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = loadPickerModule;
    script.onerror = () => {
      pickerLoadPromise = null;
      reject(new Error('Failed to load Google Picker script.'));
    };
    document.head.appendChild(script);
  });

  return pickerLoadPromise;
}

export function isGooglePickerEnvConfigured(): boolean {
  const apiKey = import.meta.env.VITE_GOOGLE_PICKER_API_KEY as
    | string
    | undefined;
  const projectNumber = import.meta.env.VITE_GOOGLE_PROJECT_NUMBER as
    | string
    | undefined;
  return Boolean(apiKey && projectNumber);
}

/**
 * Opens the Google Drive folder picker. Returns the picked folder or `null`
 * if the administrator cancelled.
 */
export async function openGoogleDriveFolderPicker(
  accessToken: string
): Promise<PickedFolder | null> {
  const developerKey = import.meta.env.VITE_GOOGLE_PICKER_API_KEY as
    | string
    | undefined;
  const appId = import.meta.env.VITE_GOOGLE_PROJECT_NUMBER as
    | string
    | undefined;

  if (!developerKey || !appId) {
    throw new Error(
      'Missing VITE_GOOGLE_PICKER_API_KEY or VITE_GOOGLE_PROJECT_NUMBER.'
    );
  }

  await ensurePickerLoaded();

  const win = window as unknown as { google?: GoogleGlobal };
  const pickerNs = win.google?.picker;
  if (!pickerNs) {
    throw new Error('Google Picker is unavailable.');
  }

  return new Promise<PickedFolder | null>((resolve) => {
    const folderView = new pickerNs.DocsView(pickerNs.ViewId.FOLDERS);
    folderView.setIncludeFolders(true);
    folderView.setSelectFolderEnabled(true);
    folderView.setMimeTypes('application/vnd.google-apps.folder');
    folderView.setMode(pickerNs.DocsViewMode.LIST);

    const builder = new pickerNs.PickerBuilder();
    builder.setDeveloperKey(developerKey);
    builder.setAppId(appId);
    builder.setOAuthToken(accessToken);
    builder.setOrigin(window.location.origin);
    builder.setTitle('Select Destination Folder for Wedding Photos');
    builder.addView(folderView);
    builder.setCallback((data: PickerCallbackData) => {
      if (data.action === pickerNs.Action.PICKED && data.docs?.[0]?.id) {
        const picked = data.docs[0];
        resolve({
          id: picked.id!,
          name: picked.name || 'Selected Folder',
        });
      } else if (data.action === pickerNs.Action.CANCEL) {
        resolve(null);
      }
    });

    const picker = builder.build();
    picker.setVisible(true);
  });
}
