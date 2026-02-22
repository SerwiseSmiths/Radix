import api from "../config/api.config";
import { APP_NAME, APP_VERSION } from "../config/app.config";
import { compareVersions } from "../utils/version.util";

export type UpdateInfo = {
  forceUpdate: boolean;
  optionalUpdate: boolean;
  latestVersion: string;
  storeUrl: string;
};

export async function checkAppVersion(): Promise<UpdateInfo | null> {
  try {
    const res = await api.get<{ data: { latestVersion: string; minRequiredVersion: string; storeUrl: string } }>(
      `/config/app-version?app=${APP_NAME}`
    );
    const data = res.data?.data;
    if (!data?.latestVersion) return null;

    const current = APP_VERSION;
    const latest = data.latestVersion;
    const minRequired = data.minRequiredVersion || latest;
    const storeUrl = data.storeUrl || "https://play.google.com/store/apps";

    const forceUpdate = compareVersions(current, minRequired) < 0;
    const optionalUpdate = !forceUpdate && compareVersions(current, latest) < 0;

    if (!forceUpdate && !optionalUpdate) return null;

    return {
      forceUpdate,
      optionalUpdate,
      latestVersion: latest,
      storeUrl,
    };
  } catch (e) {
    console.warn("App version check failed:", e);
    return null;
  }
}
