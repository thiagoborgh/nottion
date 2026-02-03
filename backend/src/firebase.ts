import * as admin from 'firebase-admin'

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH

if (!admin.apps.length) {
  if (serviceAccountJson) {
    try {
      const obj = JSON.parse(serviceAccountJson)
      admin.initializeApp({ credential: admin.credential.cert(obj as any) })
      console.log('Firebase admin initialized from JSON env')
    } catch (e) {
      console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON', e)
    }
  } else if (serviceAccountPath) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const obj = require(serviceAccountPath)
      admin.initializeApp({ credential: admin.credential.cert(obj) })
      console.log('Firebase admin initialized from service account file')
    } catch (e) {
      console.error('Failed to load service account from path', e)
    }
  } else {
    // Not initialized; may be running in GCP environment where default credentials are available
    try {
      admin.initializeApp()
      console.log('Firebase admin initialized with default credentials')
    } catch (e) {
      console.warn('Firebase admin not initialized; no credentials provided')
    }
  }
}

export { admin }
