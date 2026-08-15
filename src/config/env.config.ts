/**
 * Environment configuration (development vs production).
 * - Development: __DEV__ true (Metro/debug builds).
 * - Production: __DEV__ false (release builds).
 */

export type Environment = 'local' | 'pre-prod' | 'production';

// ---> CHANGE THIS TO SWITCH ENVIRONMENTS <---
export const CURRENT_ENV: Environment = 'production';

export const IS_DEV = (CURRENT_ENV as string) !== 'production';

const localIpAddress = "10.206.229.6"

const ENV_CONFIG = {
  local: {
    BASE_URL: `http://${localIpAddress}:4000/api/v2`,
    SOCKET_URL: `http://${localIpAddress}:4000`,
    CMS_BASE_URL: `http://${localIpAddress}:1337/api`,
    SUPABASE_URL: "https://ldzsbcnflrnoqpgjkyvt.supabase.co/rest/v1/",
    SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxkenNiY25mbHJub3FwZ2preXZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MTA3ODIsImV4cCI6MjA5MjE4Njc4Mn0.RhNAzaf5Mxxi6h4az0xLgem9a1JqbhSklQGuYWB-bSs"
  },
  'pre-prod': {
    BASE_URL: "https://api.serwise.co.in/api/v2",
    SOCKET_URL: "https://api.serwise.co.in",
    CMS_BASE_URL: "https://essential-attraction-4d7c96dc2a.strapiapp.com/api",
    SUPABASE_URL: "https://ldzsbcnflrnoqpgjkyvt.supabase.co/rest/v1/",
    SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxkenNiY25mbHJub3FwZ2preXZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MTA3ODIsImV4cCI6MjA5MjE4Njc4Mn0.RhNAzaf5Mxxi6h4az0xLgem9a1JqbhSklQGuYWB-bSs"
  },
  production: {
    BASE_URL: "https://api.serwise.co.in/api/v2",
    SOCKET_URL: "https://api.serwise.co.in",
    CMS_BASE_URL: "https://essential-attraction-4d7c96dc2a.strapiapp.com/api",
    SUPABASE_URL: "https://ldzsbcnflrnoqpgjkyvt.supabase.co/rest/v1/",
    SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxkenNiY25mbHJub3FwZ2preXZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MTA3ODIsImV4cCI6MjA5MjE4Njc4Mn0.RhNAzaf5Mxxi6h4az0xLgem9a1JqbhSklQGuYWB-bSs"
  }
};

const activeConfig = ENV_CONFIG[CURRENT_ENV];

import ConfigService from '../services/ConfigService';

export const BASE_URL = activeConfig.BASE_URL;

// These will be populated dynamically from the backend
export const getSupabaseUrl = () => ConfigService.currentConfig?.supabaseUrl || activeConfig.SUPABASE_URL || 'https://demo-project.supabase.co';
export const getSupabaseAnonKey = () => ConfigService.currentConfig?.supabaseAnonKey || activeConfig.SUPABASE_ANON_KEY || 'demo-anon-key';
export const getSafeStrapiUrl = () => ConfigService.currentConfig?.strapiUrl || activeConfig.CMS_BASE_URL;
export const getSafeStrapiToken = () => ConfigService.currentConfig?.strapiToken || 'c1998a59fc728cef801d5933022a4db9348dca1872329073f6300998d7255d7708677f3a23ee8e165d5ff315cfa9faedaabe05381eb109b58322926c73607607b3303e029752953662c026011166adf5fb89dd536dda67bff51fc9760111aea51b928fa3eb254ebaca463948e2b61589346a8882008fe8b9fd5772097ed2e4af';

// Keep these static for fallback or bootstrapping if needed
export const CMS_BASE_URL = activeConfig.CMS_BASE_URL;
export const SUPABASE_URL = activeConfig.SUPABASE_URL;
export const SUPABASE_ANON_KEY = activeConfig.SUPABASE_ANON_KEY;

// Logo assets – add radix_logo_dev.png for a different dev logo, then use it when IS_DEV
const radixLogo = require("../assets/radix_logo.png");
const radixLogoDev = require("../assets/radix_logo.png"); // replace with radix_logo_dev.png when you have it

/** Logo image source for auth screens (dev vs prod). */
export function getLogoSource(): number {
  return IS_DEV ? radixLogoDev : radixLogo;
}
