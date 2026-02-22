# Adding DM Sans font to Radix

The app is configured to use **DMSans Bold** as the default font for all text. To make it work, add the font files and link them.

## 1. Add the font files

Copy these files from the DM Sans static folder into `src/assets/fonts/DM_Sans/`:

- `DMSans-Regular.ttf`
- `DMSans-Medium.ttf`
- `DMSans-SemiBold.ttf`
- `DMSans-Bold.ttf`
- `DMSans-Light.ttf` (optional)

If you have the full DM_Sans package, they are usually in a `static/` subfolder (e.g. `static/DMSans-Regular.ttf`). Copy the ones above into `Radix/src/assets/fonts/DM_Sans/`.

## 2. Link the assets

From the Radix project root run:

```bash
npm run copy-fonts
```

(This script copies fonts to Android; it avoids the Windows error you can get with `npx react-native-asset`. If you prefer and are not on Windows, you can use `npx react-native-asset` instead.)

## 3. Rebuild the app

- **Android:** `npx react-native run-android`
- **iOS:** `npx react-native run-ios` (and run `pod install` in `ios/` if needed)

After this, all `Text` and `TextInput` will use DMSans Bold by default. Other weights (e.g. Semibold, Medium) are used when you set `fontWeight` in styles.
