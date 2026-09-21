import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';

// Default SwasthyaAI Firebase Project Config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSySwasthyaAIFirebaseDefaultKey123",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "swasthya-ai.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "swasthya-ai-teleconsult",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "swasthya-ai-teleconsult.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "987654321012",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:987654321012:web:abcdef1234567890"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

/**
 * Send a real-time message to Firestore for a specific consultation room
 * @param {string} roomId - Scoped room ID (e.g. consultation_101)
 * @param {string} senderName - Name of patient or doctor
 * @param {string} senderRole - 'PATIENT' or 'DOCTOR'
 * @param {string} text - Message text
 */
export const sendMessage = async (roomId, senderName, senderRole, text) => {
  if (!text || !text.trim()) return;
  try {
    const chatRef = collection(db, 'consultations', String(roomId), 'messages');
    await addDoc(chatRef, {
      senderName,
      senderRole,
      text: text.trim(),
      timestamp: serverTimestamp(),
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn("Firestore save fallback:", err);
  }
};

/**
 * Listen to real-time chat messages for a specific consultation room
 * @param {string} roomId - Scoped room ID (e.g. consultation_101)
 * @param {function} callback - Receives array of messages
 * @returns {function} Unsubscribe function
 */
export const subscribeToMessages = (roomId, callback) => {
  try {
    const chatRef = collection(db, 'consultations', String(roomId), 'messages');
    const q = query(chatRef, orderBy('createdAt', 'asc'));
    
    return onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(messages);
    }, (error) => {
      console.warn("Firestore subscription fallback listener:", error);
    });
  } catch (err) {
    console.warn("Firestore error:", err);
    return () => {};
  }
};
