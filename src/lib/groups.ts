import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  arrayUnion,
  query,
  where,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { nanoid } from 'nanoid';
import { db } from './firebase';
import type { Group, CreateGroupInput, JoinGroupInput } from '../types';

const GROUPS_COLLECTION = 'groups';
const USERS_COLLECTION = 'users';

export async function createGroup(input: CreateGroupInput): Promise<Group> {
  const groupId = nanoid();
  const inviteCode = nanoid(8).toUpperCase();

  const group: Group = {
    id: groupId,
    name: input.name,
    inviteCode,
    members: [input.userId],
    currentSessionId: null,
    createdAt: Date.now(),
    createdBy: input.userId,
  };

  await setDoc(doc(db, GROUPS_COLLECTION, groupId), group);

  await updateDoc(doc(db, USERS_COLLECTION, input.userId), {
    groups: arrayUnion(groupId),
  });

  return group;
}

export async function joinGroup(input: JoinGroupInput): Promise<Group> {
  const groupsRef = collection(db, GROUPS_COLLECTION);
  const q = query(groupsRef, where('inviteCode', '==', input.inviteCode));
  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    throw new Error('Group not found with this invite code');
  }

  const groupDoc = querySnapshot.docs[0];
  const group = groupDoc.data() as Group;

  if (group.members.includes(input.userId)) {
    return group;
  }

  await updateDoc(doc(db, GROUPS_COLLECTION, group.id), {
    members: arrayUnion(input.userId),
  });

  await updateDoc(doc(db, USERS_COLLECTION, input.userId), {
    groups: arrayUnion(group.id),
  });

  return {
    ...group,
    members: [...group.members, input.userId],
  };
}

export async function getGroup(groupId: string): Promise<Group | null> {
  const groupDoc = await getDoc(doc(db, GROUPS_COLLECTION, groupId));
  
  if (!groupDoc.exists()) {
    return null;
  }

  return groupDoc.data() as Group;
}

export async function getUserGroups(userId: string): Promise<Group[]> {
  const userDoc = await getDoc(doc(db, USERS_COLLECTION, userId));
  
  if (!userDoc.exists()) {
    return [];
  }

  const userData = userDoc.data();
  const groupIds = userData.groups || [];

  if (groupIds.length === 0) {
    return [];
  }

  const groups: Group[] = [];
  for (const groupId of groupIds) {
    const group = await getGroup(groupId);
    if (group) {
      groups.push(group);
    }
  }

  return groups;
}

export function subscribeToGroup(
  groupId: string,
  callback: (group: Group | null) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const groupRef = doc(db, GROUPS_COLLECTION, groupId);

  return onSnapshot(
    groupRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as Group);
      } else {
        callback(null);
      }
    },
    (error) => {
      if (onError) {
        onError(error as Error);
      } else {
        console.error('Error subscribing to group:', error);
      }
    }
  );
}

export async function updateGroupSession(
  groupId: string,
  sessionId: string | null
): Promise<void> {
  await updateDoc(doc(db, GROUPS_COLLECTION, groupId), {
    currentSessionId: sessionId,
  });
}
