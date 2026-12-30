module.exports = {
  expo: {
    name: "TDS200_Crossplattform_exam_H2026",
    slug: "tds200-crossplattform-exam-h2026",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/images/icon.png",
    scheme: "tds200crossplattformexamh2026",
    userInterfaceStyle: "light",
    ios: {
      bundleIdentifier: "com.tds200.crossplattformexamh2026",
      supportsTablet: true,
      infoPlist: {
        // Camera, photo and location permission texts come from the plugins below.
        // CFBundleURLTypes is the URL scheme Google Sign-In uses to return to the app on iOS.
        // Built from EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID in .env, reversed the same way as in app/auth.tsx.
        CFBundleURLTypes: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
          ? [
              {
                CFBundleURLSchemes: [
                  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID.split(".").reverse().join("."),
                ],
              },
            ]
          : [],
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/images/android-icon-foreground.png",
        backgroundImage: "./assets/images/android-icon-background.png",
        monochromeImage: "./assets/images/android-icon-monochrome.png",
        backgroundColor: "#ffffff"
      },
      permissions: [
        "android.permission.CAMERA",
        "android.permission.READ_MEDIA_IMAGES",
        // Location permissions are added by the expo-location plugin below.
      ],
      package: "com.tds200.crossplattformexamh2026",
    },
    web: {
      bundler: "metro",
      output: "static",
      favicon: "./assets/images/favicon.png",
    },
    plugins: [
      "expo-router",
      // The app only takes photos, so we skip the microphone permission
      ["expo-camera", { microphonePermission: false, recordAudioAndroid: false }],
      [
        "expo-image-picker",
        {
          photosPermission:
            "Allow $(PRODUCT_NAME) to access your photos to attach to posts.",
          cameraPermission:
            "Allow $(PRODUCT_NAME) to take photos to attach to posts.",
        },
      ],
      // Sets the iOS location permission text and adds the Android
      // ACCESS_FINE_LOCATION / ACCESS_COARSE_LOCATION permissions.
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "Allow $(PRODUCT_NAME) to access your location to attach it to posts.",
        },
      ],
      [
        "expo-splash-screen",
        {
          image: "./assets/images/splash-icon.png",
          imageWidth: 200,
          resizeMode: "contain",
          backgroundColor: "#ffffff",
        },
      ],
    ],
    experiments: {
      typedRoutes: true,
    },
  },
};