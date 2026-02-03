import { admin } from './firebase'

const firestore = admin.firestore()

export async function saveTaskToFirestore(task: any) {
  const id = task.id || firestore.collection('tasks').doc().id
  await firestore.collection('tasks').doc(id).set({ ...task, updatedAt: new Date().toISOString() })
  return id
}

export async function getTaskFromFirestore(id: string) {
  const doc = await firestore.collection('tasks').doc(id).get()
  return doc.exists ? { id: doc.id, ...doc.data() } : null
}

export { firestore }
