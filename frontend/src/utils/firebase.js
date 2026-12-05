// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth,GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "fresherai-47ea2.firebaseapp.com",
  projectId: "fresherai-47ea2",
  storageBucket: "fresherai-47ea2.firebasestorage.app",
  messagingSenderId: "399701759628",
  appId: "1:399701759628:web:d8ed8bb6d5e9e10e1b4da9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider();

export { auth, provider };