import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// 🔥 1. IMPORTAMOS STORAGE
import { getStorage } from "firebase/storage"; 

const firebaseConfig = {
  apiKey: "AIzaSyDTftCfHW4Q1NJFrIeA0As7w2bRD_ji7HA",
  authDomain: "franelaspersonal.firebaseapp.com",
  projectId: "franelaspersonal",
  storageBucket: "franelaspersonal.firebasestorage.app",
  messagingSenderId: "964090887236",
  appId: "1:964090887236:web:814cebe89e57e77819d011",
  measurementId: "G-66GDJVY5Z5"
};

export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
// 🔥 2. EXPORTAMOS LA VARIABLE STORAGE
export const storage = getStorage(app);