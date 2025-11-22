import { doc, getDoc, onSnapshot, runTransaction, Timestamp } from 'firebase/firestore'
import { firestore } from '~/lib/firebase'
import type { TreeData, UserDocument } from '~/types'

const EXPERIENCE_PER_SECOND = 1
const LEVEL_THRESHOLDS = [0, 100, 250, 500, 1000, 2000, 5000, 10000]

export const calculateLevelFromExperience = (experience: number): { level: number; experience: number } => {
  let level = 0
  let expInLevel = experience

  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    const threshold = LEVEL_THRESHOLDS[i]
    const prevThreshold = LEVEL_THRESHOLDS[i - 1]
    const expNeeded = threshold - prevThreshold

    if (expInLevel >= expNeeded) {
      expInLevel -= expNeeded
      level = i
    } else {
      break
    }
  }

  return { level, experience: expInLevel }
}

export const subscribeToUserDocument = (
  userId: string,
  callback: (user: UserDocument | null) => void,
): (() => void) => {
  if (!firestore) {
    return () => undefined
  }

  const userRef = doc(firestore, 'users', userId)
  return onSnapshot(userRef, (snapshot) => {
    if (!snapshot.exists()) {
      callback(null)
      return
    }

    const data = snapshot.data()
    const tree = data.tree ?? { wateredSeconds: 0, level: 0, experience: 0 }

    callback({
      id: userId,
      displayName: data.displayName ?? 'User',
      photoURL: data.photoURL,
      tree,
      lastContributionAt: data.lastContributionAt,
    })
  })
}

export const fetchUserDocument = async (userId: string): Promise<UserDocument | null> => {
  if (!firestore) {
    return null
  }

  const userRef = doc(firestore, 'users', userId)
  const snapshot = await getDoc(userRef)

  if (!snapshot.exists()) {
    return null
  }

  const data = snapshot.data()
  const tree = data.tree ?? { wateredSeconds: 0, level: 0, experience: 0 }

  return {
    id: userId,
    displayName: data.displayName ?? 'User',
    photoURL: data.photoURL,
    tree,
    lastContributionAt: data.lastContributionAt,
  }
}

export const completePomodoroSession = async (
  userId: string,
  focusSeconds: number,
  displayName: string,
  photoURL?: string,
): Promise<void> => {
  if (!firestore || focusSeconds <= 0) {
    return
  }

  const userRef = doc(firestore, 'users', userId)

  await runTransaction(firestore, async (transaction) => {
    const snapshot = await transaction.get(userRef)
    const data = (snapshot.data() ?? {}) as Partial<UserDocument>

    const currentTree = data.tree ?? { wateredSeconds: 0, level: 0, experience: 0 }
    const newWateredSeconds = currentTree.wateredSeconds + focusSeconds
    const newExperience = (currentTree.experience ?? 0) + focusSeconds * EXPERIENCE_PER_SECOND
    const { level, experience } = calculateLevelFromExperience(newExperience)

    transaction.set(
      userRef,
      {
        displayName,
        photoURL: photoURL ?? null,
        tree: {
          wateredSeconds: newWateredSeconds,
          lastWateredAt: Timestamp.now().toDate().toISOString(),
          level,
          experience,
        },
        lastContributionAt: Timestamp.now().toDate().toISOString(),
      },
      { merge: true },
    )
  })
}

export const getTreeGrowthPercent = (tree: TreeData | undefined): number => {
  if (!tree) return 0
  const nextThreshold = LEVEL_THRESHOLDS[Math.min(tree.level + 1, LEVEL_THRESHOLDS.length - 1)]
  const currentThreshold = LEVEL_THRESHOLDS[tree.level]
  const expNeeded = nextThreshold - currentThreshold
  return Math.min(100, (tree.experience / expNeeded) * 100)
}

export const getMaxLevel = (): number => LEVEL_THRESHOLDS.length - 1
