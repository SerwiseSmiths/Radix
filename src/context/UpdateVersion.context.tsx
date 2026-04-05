import React, { createContext, useCallback, useContext, useState } from "react";
import type { UpdatePopupInfo } from "../components/UpdatePopup";
import { checkAppVersion } from "../services/AppVersion.service";

type UpdateVersionContextType = {
  updateInfo: UpdatePopupInfo | null;
  showUpdatePopup: boolean;
  checkVersion: () => Promise<void>;
  dismissUpdatePopup: () => void;
  /** For dev: show optional update popup */
  showTestOptionalUpdate: () => void;
  /** For dev: show force update popup */
  showTestForceUpdate: () => void;
};

const defaultStoreUrl = "https://play.google.com/store/apps/details?id=group.suyog.radix";

const UpdateVersionContext = createContext<UpdateVersionContextType | null>(null);

export function UpdateVersionProvider({ children }: { children: React.ReactNode }) {
  const [updateInfo, setUpdateInfo] = useState<UpdatePopupInfo | null>(null);
  const [showUpdatePopup, setShowUpdatePopup] = useState(false);

  const checkVersion = useCallback(async () => {
    console.log('[UpdateVersion] checkVersion called');
    const result = await checkAppVersion();
    if (result) {
      setUpdateInfo(result);
      setShowUpdatePopup(true);
    }
  }, []);

  const dismissUpdatePopup = useCallback(() => {
    setShowUpdatePopup(false);
    setUpdateInfo(null);
  }, []);

  const showTestOptionalUpdate = useCallback(() => {
    setUpdateInfo({
      forceUpdate: false,
      optionalUpdate: true,
      latestVersion: "99.0.0",
      apkUrl: null,
      storeUrl: defaultStoreUrl,
    });
    setShowUpdatePopup(true);
  }, []);

  const showTestForceUpdate = useCallback(() => {
    setUpdateInfo({
      forceUpdate: true,
      optionalUpdate: false,
      latestVersion: "99.0.0",
      apkUrl: null,
      storeUrl: defaultStoreUrl,
    });
    setShowUpdatePopup(true);
  }, []);

  const value: UpdateVersionContextType = {
    updateInfo,
    showUpdatePopup,
    checkVersion,
    dismissUpdatePopup,
    showTestOptionalUpdate,
    showTestForceUpdate,
  };

  return (
    <UpdateVersionContext.Provider value={value}>
      {children}
    </UpdateVersionContext.Provider>
  );
}

export function useUpdateVersion() {
  const ctx = useContext(UpdateVersionContext);
  if (!ctx) throw new Error("useUpdateVersion must be used within UpdateVersionProvider");
  return ctx;
}
