// Firebase pieces for the customer page (customer/index.html), exposed as window.FB.
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously, onAuthStateChanged, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, connectFirestoreEmulator, collection, doc, onSnapshot, query, where, setDoc, updateDoc, getDoc, runTransaction } from 'firebase/firestore';
window.FB = { initializeApp, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, signInAnonymously, onAuthStateChanged, connectAuthEmulator,
  initializeFirestore, connectFirestoreEmulator, collection, doc, onSnapshot, query, where, setDoc, updateDoc, getDoc, runTransaction };
