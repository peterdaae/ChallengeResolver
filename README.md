# ChallengeResolver

Exam project in TDS200 Cross-platform (autumn 2026). A location-based challenge app built with
React Native, Expo and Firebase.

## Platforms

- Web browser - tested
- iOS simulator - tested (Expo Go, and a native build with `npx expo run:ios`)

## How to run

**Web and iOS simulator (Expo Go)**
1. `npm install`
2. `npx expo start --clear`
3. Press `w` for web or `i` for the iOS simulator.

**Native iOS build (needed for Google Sign-In on iOS)**
1. `npx expo prebuild --clean`
2. `npx expo run:ios`

Before running, copy `.env.example` to `.env` and fill in your own Firebase project and Google keys.
Deploy `firestore.rules` and `storage.rules` to the same Firebase project. On web, open the app at
`http://127.0.0.1:8081` (not `localhost`), otherwise Google Sign-In gives `redirect_uri_mismatch`.

To see shared challenges with independent progress: create two accounts, complete a challenge
with one, then log in with the other: the same challenge is still "Not started" there.

## Implemented functionality

**Primary requirements**
1. Overview of all challenges with a status per user: Not started, In progress, Completed.
2. Each challenge has a title, description, question, target coordinates and a radius.
3. Resolve: GPS location inside the radius, a photo (uploaded to Firebase Storage) and a correct
   answer are required. The challenge becomes Completed only when all three are fulfilled.
4. Mock Location: inside radius, outside radius or typed coordinates, used instead of the GPS.
5. Email/password login (Firebase Authentication). Shared challenges, independent progress.

**Extensions**
- Google Sign-In (web and native iOS build)
- Interactive map: a Map tab with a coloured radius circle per challenge, and a map on the details screen
- NativeWind styling across the app, with a consistent design using Tailwinds default colours
- Platform adapted UI: navbar at the top on web and tabs at the bottom on iOS, a centered form on
  web and a sheet on iOS
- Edit and delete own challenges (owner only)
- Points (1 per completed challenge) and a progress bar on Home and Profile
- Filter by status on Home, sorting of your own challenges on Profile
- Likes and comments (counts shown on the cards)
- Multiple photos, with rotate and remove
- Firebase security rules and form validation
- Loading states, error messages and toasts

## Firebase

Collections: `challenges`, `progress` (id `<userId>_<challengeId>`), `comments`, `likes`.
The Firestore rules are stricter than the default: only the author can edit or delete a challenge
or comment, and a user can only read and write their own progress. The rules are in
`firestore.rules`.

Photos are stored in Firebase Storage under `posts/<userId>/<challengeId>/`.

## Google Sign-In

The OAuth consent screen is in production mode, so any Google account can sign in. Google Sign-In works on web and in the
native iOS build (`npx expo run:ios`). It does not work in Expo Go (pressing `i` in
`npx expo start`).

## Known limitations

- The answer is checked in the app, not on a server. The correct answer is stored on the challenge
  document, so a signed-in user could read it. A real solution would check it with a server
  function (for example Cloud Functions).
- Camera capture does not work in the iOS simulator, so use Gallery there.

## Libraries

- Expo, Expo Router, React Native
- Firebase (Authentication, Firestore, Storage)
- NativeWind
- @tanstack/react-query
- expo-location, expo-camera, expo-image-picker, expo-image-manipulator, expo-web-browser
- react-native-maps (iOS) and @react-google-maps/api (web)
- @react-native-picker/picker (mock location dropdown)
- react-native-toast-message
- @expo/vector-icons (Ionicons)

## Code origin and AI use

The structure follows the lecturer's code from the course (TDS200 sessions 1-12), and comments in
the code mark the patterns taken from it. We used Claude Web (Anthropic) as a coding assistant, for
example for the Haversine distance function, the location check, the map radius circles, some
design and debugging. These places are marked in the code and described in the portfolio.