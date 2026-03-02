import { initializeApp } from 'firebase/app'
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth'
import { getFirestore, collection, doc, addDoc, updateDoc, deleteDoc, setDoc, getDoc, query, orderBy, limit, onSnapshot, where, getDocs, arrayUnion, arrayRemove, serverTimestamp } from 'firebase/firestore'
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage'

const firebaseConfig = {
 apiKey: "AIzaSyAo3raKnYPD1DrNrIZvdGhyIZ9B5VtwOGI",
  authDomain: "clustr-42f09.firebaseapp.com",
  projectId: "clustr-42f09",
  storageBucket: "clustr-42f09.firebasestorage.app",
  messagingSenderId: "60199926512",
  appId: "1:60199926512:web:3d9a3a28399f8121db6035",
  measurementId: "G-3N0DCVXDJ2"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)

export {
  collection, doc, addDoc, updateDoc, deleteDoc, setDoc, getDoc,
  query, orderBy, limit, onSnapshot, where, getDocs, arrayUnion, arrayRemove, serverTimestamp,
  ref, uploadBytesResumable, getDownloadURL,
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut
}
