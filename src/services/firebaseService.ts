import { getFirestore, doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, collection, onSnapshot, deleteDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export const getWatchlist = (userId: string, callback: (watchlist: any[]) => void) => {
  const q = collection(db, `users/${userId}/animeLists`);
  return onSnapshot(q, (snapshot) => {
    const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(list);
  });
};

export const updateWatchlistItem = async (userId: string, animeId: string, itemData: any) => {
  const docRef = doc(db, `users/${userId}/animeLists/${animeId}`);
  await setDoc(docRef, { 
    ...itemData, 
    animeId,
    updatedAt: new Date().toISOString() 
  }, { merge: true });
};

export const removeFromWatchlist = async (userId: string, animeId: string) => {
  const docRef = doc(db, `users/${userId}/animeLists/${animeId}`);
  await deleteDoc(docRef);
};

export const getUserProfile = async (userId: string) => {
  const docRef = doc(db, `users/${userId}`);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data();
  }
  return null;
};
