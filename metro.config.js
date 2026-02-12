const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
    // Configure dedicated port for Radix to avoid conflicts with Serwise

};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
