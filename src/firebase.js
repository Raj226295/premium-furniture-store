import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDjinvq16gecY_4R0f3i_emzdt7tlbKrVc",
  authDomain: "sajawat-niketan.firebaseapp.com",
  projectId: "sajawat-niketan",
  storageBucket: "sajawat-niketan.firebasestorage.app",
  messagingSenderId: "1033540217221",
  appId: "1:1033540217221:web:e368dad2b83197658d7cec"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();