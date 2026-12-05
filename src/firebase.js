import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'
const firebaseConfig = { apiKey: "AIzaSyCU5AX80uAchlvim5PHqzwOH3_A0PqUHGU", authDomain: "unilang-monde.firebaseapp.com", databaseURL: "https://unilang-monde-default-rtdb.firebaseio.com", projectId: "unilang-monde", storageBucket: "unilang-monde.firebasestorage.app", messagingSenderId: "255893614177", appId: "1:255893614177:web:e1c3e2bc277fab3f590420" }
const app = initializeApp(firebaseConfig)
export const db = getDatabase(app)
