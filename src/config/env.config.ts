/**
 * Environment configuration (development vs production).
 * - Development: __DEV__ true (Metro/debug builds).
 * - Production: __DEV__ false (release builds).
 */

export type Environment = 'local' | 'pre-prod' | 'production';

// ---> CHANGE THIS TO SWITCH ENVIRONMENTS <---
export const CURRENT_ENV: Environment = 'production';

export const IS_DEV = (CURRENT_ENV as string) !== 'production';

const localIpAddress = "10.138.140.6"

const ENV_CONFIG = {
  local: {
    BASE_URL: `http://${localIpAddress}:4000/api/v2`, // Example local IP
    SOCKET_URL: `http://${localIpAddress}:4000`,
    CMS_BASE_URL: `https://serwise-strapi-bdba.onrender.com` // Example local IP for strapi
  },
  'pre-prod': {
    BASE_URL: "https://backend-8cel.onrender.com/api/v2",
    SOCKET_URL: "https://backend-8cel.onrender.com",
    CMS_BASE_URL: "https://serwise-strapi-bdba.onrender.com"
  },
  production: {
    // Modify this later when production URLs exist for Radix if they differ
    BASE_URL: "https://backend-8cel.onrender.com/api/v2",
    SOCKET_URL: "https://backend-8cel.onrender.com",
    CMS_BASE_URL: "https://serwise-strapi-bdba.onrender.com"
  }
};

const activeConfig = ENV_CONFIG[CURRENT_ENV];

export const BASE_URL = activeConfig.BASE_URL;
export const SOCKET_URL = activeConfig.SOCKET_URL;
export const CMS_BASE_URL = activeConfig.CMS_BASE_URL;

// Logo assets – add radix_logo_dev.png for a different dev logo, then use it when IS_DEV
const radixLogo = require("../assets/radix_logo.png");
const radixLogoDev = require("../assets/radix_logo.png"); // replace with radix_logo_dev.png when you have it

/** Logo image source for auth screens (dev vs prod). */
export function getLogoSource(): number {
  return IS_DEV ? radixLogoDev : radixLogo;
}
