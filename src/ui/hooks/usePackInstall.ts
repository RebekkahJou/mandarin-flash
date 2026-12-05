import { useEffect, useRef, useState } from 'react';

import { packFailureMessage, packInstalledMessage } from '../../services/packs/packMessages';
import { useLanguagePacks } from '../LanguagePacksContext';

export enum PackInstallStatus {
  Installing = 'installing',
  Installed = 'installed',
  Failed = 'failed',
}

export interface PackInstallState {
  status: PackInstallStatus;
  message: string;
}

const INSTALLING_STATE: PackInstallState = {
  status: PackInstallStatus.Installing,
  message: 'Checking and installing the language pack…',
};
const NO_FILE_STATE: PackInstallState = {
  status: PackInstallStatus.Failed,
  message: 'No language pack was opened.',
};

/**
 * Installs the pack file the user opened with the app (route B), once. Until isReady, it waits
 * (e.g. for the owner's permission) and shows as installing.
 */
export function usePackInstall(sourceUri: string | undefined, isReady = true): PackInstallState {
  const { installPack } = useLanguagePacks();
  const [hasStarted, setHasStarted] = useState(false);
  const [result, setResult] = useState<PackInstallState | null>(null);
  // Installing reads and copies a large file; a re-render must not start it a second time.
  const startedRef = useRef(false);

  useEffect(() => {
    if (!isReady || startedRef.current || !sourceUri) return;
    startedRef.current = true;
    setHasStarted(true);
    installPack(sourceUri)
      .then((pack) =>
        setResult({
          status: PackInstallStatus.Installed,
          message: packInstalledMessage(pack),
        }),
      )
      .catch((error: unknown) =>
        setResult({ status: PackInstallStatus.Failed, message: packFailureMessage(error) }),
      );
  }, [isReady, sourceUri, installPack]);

  if (result) return result;
  if (!isReady || hasStarted) return INSTALLING_STATE;
  return sourceUri ? INSTALLING_STATE : NO_FILE_STATE;
}
