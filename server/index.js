// server/index.js  (ESM / "type": "module")

import dotenv from 'dotenv';
dotenv.config(); // loads server/.env

import express from 'express';
import cors from 'cors';
import admin from 'firebase-admin';

import connectDB from './config/db.js';
import boxRoutes from './routes/boxes.js';

// --- Firebase Admin init ---
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    }),
  });
}

// --- Verify Bearer token middleware ---
function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });

  admin
    .auth()
    .verifyIdToken(token)
    .then((decoded) => {
      req.user = { uid: decoded.uid, email: decoded.email || null };
      next();
    })
    .catch((err) =>
      res.status(401).json({ error: 'Invalid token', details: err.message })
    );
}

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

connectDB();

// Protect boxes routes (client must send Authorization: Bearer <idToken>)
app.use('/api/boxes', verifyFirebaseToken, boxRoutes);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});


//start the server with `node server/index.js`
// and visit http://localhost:3001/api/boxes to see the boxes API in action