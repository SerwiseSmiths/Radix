/**
 * Patches React Native's Text and TextInput so all text uses DMSans by default.
 * Must be required from index.js before the app loads.
 */
import React from 'react';
import RN from 'react-native';
import { getFontFamilyForWeight } from '../config/fonts';

const OriginalText = RN.Text;
const OriginalTextInput = RN.TextInput;

function flattenStyle(style: unknown): Record<string, unknown> {
  if (style == null) return {};
  if (Array.isArray(style)) {
    return Object.assign({}, ...style.map(flattenStyle));
  }
  return (style as Record<string, unknown>) || {};
}

function mergeFontIntoStyle(style: unknown): unknown[] {
  const flat = flattenStyle(style);
  const fontWeight = flat.fontWeight as string | number | undefined;
  const fontFamily = (flat.fontFamily as string) || getFontFamilyForWeight(fontWeight);
  const base = { fontFamily };
  if (Array.isArray(style)) return [base, ...style];
  return [base, style];
}

function createPatchedText(Original: typeof RN.Text) {
  return function PatchedText(props: React.ComponentProps<typeof RN.Text>) {
    const { style, ...rest } = props;
    const mergedStyle = mergeFontIntoStyle(style);
    return React.createElement(Original, { ...rest, style: mergedStyle });
  };
}

function createPatchedTextInput(Original: typeof RN.TextInput) {
  return function PatchedTextInput(props: React.ComponentProps<typeof RN.TextInput>) {
    const { style, ...rest } = props;
    const mergedStyle = mergeFontIntoStyle(style);
    return React.createElement(Original, { ...rest, style: mergedStyle });
  };
}

export function patchReactNativeText() {
  RN.Text = createPatchedText(OriginalText);
  RN.TextInput = createPatchedTextInput(OriginalTextInput);
}

// Apply patch as soon as this module is loaded (before App).
patchReactNativeText();
