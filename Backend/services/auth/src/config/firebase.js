import { applicationDefault, cert, initializeApp } from "firebase-admin";
import { readFileSync } from "node:fs";
import "dotenv/config";

function getCredential() {
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (serviceAccountJson) {
        return cert(JSON.parse(serviceAccountJson));
    }

    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        return applicationDefault();
    }

    try {
        const serviceAccountUrl = new URL("../serviceAccountKey.json", import.meta.url);
        const serviceAccount = JSON.parse(readFileSync(serviceAccountUrl, "utf8"));
        return cert(serviceAccount);
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }

        return applicationDefault();
    }
}

export const app = initializeApp({
    credential: getCredential()
});