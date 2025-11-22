import { 
  assertFails, 
  assertSucceeds, 
  initializeTestEnvironment,
  RulesTestEnvironment
} from '@firebase/rules-unit-testing';
import { 
  setDoc, 
  doc, 
  getDoc,
  deleteDoc
} from 'firebase/firestore';
import { readFileSync } from 'fs';
import { describe, beforeAll, afterAll, beforeEach, it } from 'vitest';

let testEnv: RulesTestEnvironment;

const PROJECT_ID = 'test-project';
const USER_ID = 'test-user-id';
const OTHER_USER_ID = 'other-user-id';

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });
});

afterAll(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

describe('Firestore Security Rules', () => {
  describe('Users collection', () => {
    it('should deny unauthenticated reads', async () => {
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      await assertFails(getDoc(doc(unauthedDb, 'users', USER_ID)));
    });

    it('should deny unauthenticated writes', async () => {
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      await assertFails(
        setDoc(doc(unauthedDb, 'users', USER_ID), { email: 'test@test.com' })
      );
    });

    it('should allow users to read their own document', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'users', USER_ID), {
          email: 'test@test.com',
          uid: USER_ID,
        });
      });

      await assertSucceeds(getDoc(doc(authedDb, 'users', USER_ID)));
    });

    it('should allow users to write their own document', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      await assertSucceeds(
        setDoc(doc(authedDb, 'users', USER_ID), {
          email: 'test@test.com',
          uid: USER_ID,
          settings: { theme: 'dark' },
        })
      );
    });

    it('should deny users from reading other users documents', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'users', OTHER_USER_ID), {
          email: 'other@test.com',
          uid: OTHER_USER_ID,
        });
      });

      await assertFails(getDoc(doc(authedDb, 'users', OTHER_USER_ID)));
    });

    it('should deny users from writing to other users documents', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'users', OTHER_USER_ID), {
          email: 'other@test.com',
          uid: OTHER_USER_ID,
        });
      });

      await assertFails(
        setDoc(doc(authedDb, 'users', OTHER_USER_ID), {
          email: 'hacked@test.com',
        })
      );
    });

    it('should allow users to delete their own document', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'users', USER_ID), {
          email: 'test@test.com',
          uid: USER_ID,
        });
      });

      await assertSucceeds(deleteDoc(doc(authedDb, 'users', USER_ID)));
    });

    it('should deny users from deleting other users documents', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'users', OTHER_USER_ID), {
          email: 'other@test.com',
          uid: OTHER_USER_ID,
        });
      });

      await assertFails(deleteDoc(doc(authedDb, 'users', OTHER_USER_ID)));
    });
  });

  describe('Groups collection (future skeleton)', () => {
    it('should deny unauthenticated reads', async () => {
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      await assertFails(getDoc(doc(unauthedDb, 'groups', 'group1')));
    });

    it('should deny unauthenticated writes', async () => {
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      await assertFails(
        setDoc(doc(unauthedDb, 'groups', 'group1'), {
          name: 'Test Group',
          members: [USER_ID],
        })
      );
    });

    it('should allow group members to read group documents', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'groups', 'group1'), {
          name: 'Test Group',
          members: [USER_ID, OTHER_USER_ID],
        });
      });

      await assertSucceeds(getDoc(doc(authedDb, 'groups', 'group1')));
    });

    it('should deny non-members from reading group documents', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'groups', 'group1'), {
          name: 'Test Group',
          members: [OTHER_USER_ID],
        });
      });

      await assertFails(getDoc(doc(authedDb, 'groups', 'group1')));
    });
  });

  describe('Sessions collection (future skeleton)', () => {
    it('should deny unauthenticated reads', async () => {
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      await assertFails(getDoc(doc(unauthedDb, 'sessions', 'session1')));
    });

    it('should deny unauthenticated writes', async () => {
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      await assertFails(
        setDoc(doc(unauthedDb, 'sessions', 'session1'), {
          ownerId: USER_ID,
          participants: [],
        })
      );
    });

    it('should allow session owner to create sessions', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      await assertSucceeds(
        setDoc(doc(authedDb, 'sessions', 'session1'), {
          ownerId: USER_ID,
          participants: [],
        })
      );
    });

    it('should allow session participants to read sessions', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'sessions', 'session1'), {
          ownerId: OTHER_USER_ID,
          participants: [USER_ID],
        });
      });

      await assertSucceeds(getDoc(doc(authedDb, 'sessions', 'session1')));
    });

    it('should deny non-participants from reading sessions', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      
      await testEnv.withSecurityRulesDisabled(async (context) => {
        await setDoc(doc(context.firestore(), 'sessions', 'session1'), {
          ownerId: OTHER_USER_ID,
          participants: [],
        });
      });

      await assertFails(getDoc(doc(authedDb, 'sessions', 'session1')));
    });
  });

  describe('Other collections', () => {
    it('should deny all access to undefined collections', async () => {
      const authedDb = testEnv.authenticatedContext(USER_ID).firestore();
      await assertFails(getDoc(doc(authedDb, 'undefined-collection', 'doc1')));
      await assertFails(
        setDoc(doc(authedDb, 'undefined-collection', 'doc1'), { data: 'test' })
      );
    });

    it('should deny unauthenticated access to undefined collections', async () => {
      const unauthedDb = testEnv.unauthenticatedContext().firestore();
      await assertFails(getDoc(doc(unauthedDb, 'undefined-collection', 'doc1')));
      await assertFails(
        setDoc(doc(unauthedDb, 'undefined-collection', 'doc1'), { data: 'test' })
      );
    });
  });
});
