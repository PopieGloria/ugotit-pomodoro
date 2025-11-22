import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { User } from '../types';

const USERS_COLLECTION = 'users';

export async function createUser(userId: string, name: string, email: string): Promise<User> {
  const user: User = {
    id: userId,
    name,
    email,
    groups: [],
    createdAt: Date.now(),
  };

  await setDoc(doc(db, USERS_COLLECTION, userId), user);
  return user;
}

export async function getUser(userId: string): Promise<User | null> {
  const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));
  
  if (!userDoc.exists()) {
    return null;
  }

  return userDoc.data() as User;
}

export async function getUsersByIds(userIds: string[]): Promise<User[]> {
  if (userIds.length === 0) {
    return [];
  }

  const users: User[] = [];
  for (const userId of userIds) {
    const user = await getUser(userId);
    if (user) {
      users.push(user);
    }
  }

  return users;
}

export async function getOrCreateUser(
  userId: string,
  name: string,
  email: string
): Promise<User> {
  const existingUser = await getUser(userId);
  
  if (existingUser) {
    return existingUser;
  }

  return createUser(userId, name, email);
}
