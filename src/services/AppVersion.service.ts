import axios from "axios";
import { CMS_BASE_URL } from "../config/env.config";
import { APP_NAME, APP_VERSION } from "../config/app.config";
import { compareVersions } from "../utils/version.util";

// Same token used by CMS.service.ts
const STRAPI_API_TOKEN =
  "f4eccc44c4419a4e4836ee925ffd94300330212b5f40bd398d42a4c6f9d3ca35a136b98b252a4b3e41ba2080d57abd874873543eacc76f2858d3ab2712c115389aec6b9d67f063671cbe548d3798429e7243bb8f579cd71992e2fce6166698aff2fa5a7e9f6baf73b5636de7535e4595e0141440d274a6bbda7eaf63eec49b30";

export type UpdateInfo = {
  forceUpdate: boolean;
  optionalUpdate: boolean;
  latestVersion: string;
  apkUrl: string | null;
  storeUrl: string;
};

export async function checkAppVersion(): Promise<UpdateInfo | null> {
  console.log('[AppVersion] checkAppVersion called, url:', `${CMS_BASE_URL}/api/app-version?populate=${APP_NAME}_apk`);
  try {
    const res = await axios.get(
      `${CMS_BASE_URL}/api/app-version?populate=${APP_NAME}_apk`,
      {
        headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
      }
    );

    const data = res.data?.data;
    console.log('[AppVersion] Strapi response data:', JSON.stringify(data));
    if (!data) return null;

    const latestVersion: string = data[`${APP_NAME}_version`];
    const minRequired: string = data[`${APP_NAME}_min_required_version`] || latestVersion;
    const isForced: boolean = data.is_forced ?? false;
    const apkFile = data[`${APP_NAME}_apk`];
    const apkUrl = apkFile?.url ? `${CMS_BASE_URL}${apkFile.url}` : null;

    console.log(latestVersion)
    console.log(minRequired)

    if (!latestVersion) return null;

    const current = APP_VERSION;
    console.log(current)
    const forceUpdate = isForced || compareVersions(current, minRequired) < 0;
    console.log(forceUpdate)
    const optionalUpdate = !forceUpdate && compareVersions(current, latestVersion) < 0;
    console.log(optionalUpdate)

    if (!forceUpdate && !optionalUpdate) return null;

    return {
      forceUpdate,
      optionalUpdate,
      latestVersion,
      apkUrl,
      storeUrl: "https://play.google.com/store/apps/details?id=group.suyog.radix",
    };
  } catch (e) {
    console.warn("App version check failed:", e);
    return null;
  }
}
