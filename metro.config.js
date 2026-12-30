const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Package "exports" resolution is on by default in Expo SDK 54, with the
// "react-native" condition on iOS/Android and "browser" on web. Forcing
// "react-native" for every platform made web load Firebase Auth's RN build,
// so the web login was lost on reload.

module.exports = withNativeWind(config, { input: "./global.css" });
