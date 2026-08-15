/**
 * @format
 */

import 'react-native-url-polyfill/auto';

// Apply DMSans Bold as default font before any app code loads.
import './src/utils/patchReactNativeText';

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
