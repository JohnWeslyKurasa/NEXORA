import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { cert, initializeApp } from "firebase-admin/app";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let serviceAccount;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} else {
  const keyPath = path.resolve(__dirname, "../serviceAccountKey.json");
  serviceAccount = JSON.parse(fs.readFileSync(keyPath, "utf-8"));
}

export const app = initializeApp({
  credential: cert(serviceAccount),
});
