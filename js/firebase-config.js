const firebaseConfig = {
  apiKey: "AIzaSyCAsjFq-GtG-6W2wmWSODdafR2Uh274qSA",
  authDomain: "the-workshop-e9461.firebaseapp.com",
  projectId: "the-workshop-e9461",
  storageBucket: "the-workshop-e9461.firebasestorage.app",
  messagingSenderId: "886247718431",
  appId: "1:886247718431:web:ad52cd2281e1fdf2865f2a"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

window.firebaseConfig = firebaseConfig;
window.auth = auth;
window.db = db;
window.storage = storage;