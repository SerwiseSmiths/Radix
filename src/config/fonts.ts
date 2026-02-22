/**
 * DM Sans font family names (must match linked .ttf filenames without extension).
 * Copy static fonts from DM_Sans/static/ into DM_Sans/ and run: npx react-native-asset
 */
export const Fonts = {
  Regular: 'DMSans-Regular',
  Medium: 'DMSans-Medium',
  SemiBold: 'DMSans-SemiBold',
  Bold: 'DMSans-Bold',
  Light: 'DMSans-Light',
} as const;

/** Default font for all text when no weight is specified. */
export const defaultFontFamily = Fonts.Bold;

/**
 * Pick font family by fontWeight (for use in patched Text/TextInput).
 */
export function getFontFamilyForWeight(
  fontWeight?: string | number
): string {
  const w = String(fontWeight ?? '');
  if (['700', 'bold'].includes(w)) return Fonts.Bold;
  if (['600'].includes(w)) return Fonts.SemiBold;
  if (['500'].includes(w)) return Fonts.Medium;
  if (['300', 'light'].includes(w)) return Fonts.Light;
  return Fonts.Bold;
}
