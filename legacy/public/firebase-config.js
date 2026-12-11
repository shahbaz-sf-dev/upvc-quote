// 1) Paste the config from Firebase console > Project settings > Your apps > Web app.
export const firebaseConfig = {
  apiKey: "AIzaSyBdzzDNmbQzi4ma67QG0JsPgexC58RzfIw",
  authDomain: "upvc-quote.firebaseapp.com",
  projectId: "upvc-quote",
  storageBucket: "upvc-quote.firebasestorage.app",
  messagingSenderId: "1038625210947",
  appId: "1:1038625210947:web:6ab8b59ed5522509a24af6",
  measurementId: "G-TD3PFBYW5Q"
};
// 2) Your own admin email. Create this user in Firebase console > Authentication > Users > Add user.
//    Use the same email in firestore.rules.
export const ADMIN_EMAIL = "101shahbazmd@gmail.com";

// 3) Business usernames become hidden emails on this domain. It does not need to exist. Leave as is.
export const LOGIN_DOMAIN = "users.upvc-quote.app";