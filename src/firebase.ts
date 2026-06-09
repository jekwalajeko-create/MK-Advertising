import { AppUser, PortfolioProject, DesignRequest, ChatMessage, ChatThread, SiteSettings, DesignTask, QuestionnaireService } from './types';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, signInAnonymously, signOut as firebaseSignOut, 
  onAuthStateChanged as firebaseOnAuthStateChanged,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider
} from 'firebase/auth';
import { 
  getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc,
  collection, query, onSnapshot, orderBy 
} from 'firebase/firestore';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';

// Let's implement our custom local state manager to keep things in localStorage for full persistence and zero startup failure.
const FEEDBACK_PREFIX = 'aureum_';

const getLocal = <T>(key: string, def: T): T => {
  const val = localStorage.getItem(FEEDBACK_PREFIX + key);
  return val ? JSON.parse(val) : def;
};

const setLocal = (key: string, data: any) => {
  localStorage.setItem(FEEDBACK_PREFIX + key, JSON.stringify(data));
  // Dispatch custom storage update event for real-time listener simulation
  window.dispatchEvent(new Event('aureum_db_update'));
};

const defaultServices: QuestionnaireService[] = [
  // Social
  { id: 's1', name: 'Poster', nameAr: 'بوستر', price: 50, category: 'social' },
  { id: 's2', name: 'Carousel', nameAr: 'كاروسيل', price: 100, category: 'social' },
  { id: 's3', name: 'Video', nameAr: 'فيديو', price: 200, category: 'social' },
  { id: 's4', name: 'Influencer Ad', nameAr: 'إعلان مع أنفلونسر', price: 500, category: 'social' },
  // Print
  { id: 'p1', name: 'Folded Brochures', nameAr: 'بروشورات مطوية', price: 80, category: 'print' },
  { id: 'p2', name: 'Product Packaging', nameAr: 'تغليف المنتجات', price: 150, category: 'print' },
  { id: 'p3', name: 'Outdoor Prints', nameAr: 'مطبوعات الطرق', price: 300, category: 'print' },
  { id: 'p4', name: 'Storefront Facades', nameAr: 'الواجهات', price: 400, category: 'print' },
  { id: 'p5', name: 'Business Cards', nameAr: 'الكارت الشخصي', price: 30, category: 'print' },
  { id: 'p6', name: 'Special Prints', nameAr: 'مطبوعات خاصة', price: 100, category: 'print' }
];

const defaultSettings: SiteSettings = {
  logoUrl: '',
  whatsappPhone: '+15550199',
  telegramLink: 'https://t.me/aureum_agency',
  supportEmail: 'concierge@aureum.agency',
  siteName: 'MK',
  coverUrl: '',
  branches: ['مدينة المنزلة - الدقهلية'],
  services: defaultServices
};

const defaultProjects: PortfolioProject[] = [
  {
    id: 'p1',
    imageUrl: 'https://images.unsplash.com/photo-1542744095-fcf48d80b0fd?auto=format&fit=crop&q=80&w=1200',
    title: 'The Obsidian Identity',
    category: 'Logo & Branding',
    description: 'A complete avant-garde rebrand for a modern luxury Swiss timepiece manufacture.',
    authorId: 'admin_gold',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString()
  },
  {
    id: 'p2',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
    title: 'Solstice Couture Launch',
    category: 'Digital Campaigns',
    description: 'Bespoke editorial campaign achieving 140% engagement for Milan fashion house Solstice.',
    authorId: 'director_gold',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString()
  },
  {
    id: 'p3',
    imageUrl: 'https://images.unsplash.com/photo-1600132806370-bf17e65e942f?auto=format&fit=crop&q=80&w=1200',
    title: 'Aether Mobile Experience',
    category: 'High-Fidelity UI/UX',
    description: 'A private mobile application layout crafted for a Michelin-starred concierge service.',
    authorId: 'admin_gold',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString()
  },
  {
    id: 'p4',
    imageUrl: 'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&q=80&w=1200',
    title: 'Vespera Dark Spatial Web',
    category: 'High-Fidelity UI/UX',
    description: 'An interactive 3D dark-space spatial web experience loaded with liquid-glass interactive panels.',
    authorId: 'director_gold',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
  },
  {
    id: 'p5',
    imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=1200',
    title: 'MK Celestial Emblem',
    category: 'Logo & Branding',
    description: 'Rigorous mathematical reconstruction of our signature agency signature using golden ratio proportions.',
    authorId: 'admin_gold',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString()
  }
];

// Seed the mock database initially
if (!localStorage.getItem(FEEDBACK_PREFIX + 'settings')) {
  setLocal('settings', defaultSettings);
} else {
  const currentSettings = getLocal<SiteSettings>('settings', defaultSettings);
  if (!currentSettings.services || currentSettings.services.length === 0) {
    currentSettings.services = defaultServices;
    setLocal('settings', currentSettings);
  }
}
if (!localStorage.getItem(FEEDBACK_PREFIX + 'projects')) {
  setLocal('projects', defaultProjects);
}
const initialUsers: any[] = [
  {
    uid: 'u_admin',
    email: 'jekwalajeko2@gmail.com',
    password: 'MK2020@westore',
    name: 'Gabriel Aureum (Principal)',
    role: 'admin',
    username: 'MK@top',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'u_director',
    email: 'director@aureum.agency',
    password: 'director_pass',
    name: 'Evelyn Vane (Art Director)',
    role: 'art-director',
    username: 'director_gold',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'u_designer',
    email: 'designer@aureum.agency',
    password: 'designer_pass',
    name: 'Marcus Gray (Designer)',
    role: 'designer',
    username: 'designer_gold',
    createdAt: new Date().toISOString()
  },
  {
    uid: 'u_accountant',
    email: 'accountant@aureum.agency',
    password: 'accountant_pass',
    name: 'Sophia Loren (Accountant)',
    role: 'accountant',
    username: 'accountant_gold',
    createdAt: new Date().toISOString()
  }
];

if (!localStorage.getItem(FEEDBACK_PREFIX + 'users')) {
  setLocal('users', initialUsers);
} else {
  const currentUsers = getLocal<any[]>('users', []);
  const existingAdminIdx = currentUsers.findIndex(u => u.role === 'admin' || u.uid === 'u_admin');
  if (existingAdminIdx > -1) {
    currentUsers[existingAdminIdx] = {
      ...currentUsers[existingAdminIdx],
      email: 'jekwalajeko2@gmail.com',
      password: 'MK2020@westore',
      role: 'admin',
      username: currentUsers[existingAdminIdx].username || 'MK@top'
    };
  } else {
    currentUsers.push(initialUsers[0]);
  }
  const updatedUsers = currentUsers.map(u => {
    if (!u.username) {
      u.username = u.email.split('@')[0];
    }
    return u;
  });
  setLocal('users', updatedUsers);
}
if (!localStorage.getItem(FEEDBACK_PREFIX + 'requests')) {
  const initialRequests: DesignRequest[] = [
    {
      id: 'r1',
      clientUid: 'u_client_demo',
      clientName: 'Julian Sterling',
      contactPhone: '+1 234 567 8901',
      contactEmail: 'sterling@luxuryholdings.com',
      companyName: 'Sterling & Co.',
      designType: 'logo-branding',
      quantity: 1,
      styleSelection: 'swiss-minimal',
      comments: 'Please incorporate a custom bespoke emblem highlighting our Swiss heritage.',
      status: 'pending',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 86400000).toISOString()
    }
  ];
  setLocal('requests', initialRequests);
}
if (!localStorage.getItem(FEEDBACK_PREFIX + 'chats')) {
  const initialThreads: ChatThread[] = [
    {
      id: 'thread_u_client_demo',
      clientUid: 'u_client_demo',
      clientName: 'Julian Sterling',
      lastMessage: 'Let me know when the first drafts are ready.',
      updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      unreadCount: 0
    }
  ];
  setLocal('chats', initialThreads);
}
if (!localStorage.getItem(FEEDBACK_PREFIX + 'messages_thread_u_client_demo')) {
  const initialMessages: ChatMessage[] = [
    {
      id: 'm1',
      senderId: 'u_client_demo',
      senderName: 'Julian Sterling',
      text: 'Hello, I have submitted our formal branding questionnaire.',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    {
      id: 'm2',
      senderId: 'u_admin',
      senderName: 'Gabriel Aureum (Principal)',
      text: 'Welcome to Aureum, Julian. Our design director Evelyn is already analyzing your blueprint.',
      createdAt: new Date(Date.now() - 1.9 * 86400000).toISOString()
    },
    {
      id: 'm3',
      senderId: 'u_client_demo',
      senderName: 'Julian Sterling',
      text: 'Excellent. Let me know when the first drafts are ready.',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
    }
  ];
  setLocal('messages_thread_u_client_demo', initialMessages);
}

// Global active user session state simulation
let currentUserSession: AppUser | null = getLocal<AppUser | null>('session', null);
const authListeners: ((user: AppUser | null) => void)[] = [];

// 1. Firebase Configuration and Initialization
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const isFirebaseConfigured = !!(
  firebaseConfig.apiKey && 
  firebaseConfig.projectId && 
  firebaseConfig.appId
);

export let app: any = null;
export let auth: any = null;
export let db: any = null;
export let storage: any = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
  } catch (err) {
    console.error("Firebase initialization failed, falling back to local simulation:", err);
  }
}

// 2. Helper to upload base64 images to Firebase Storage
const uploadBase64 = async (base64Data: string, path: string): Promise<string> => {
  if (!storage) return base64Data;
  try {
    const storageRef = ref(storage, path);
    const matches = base64Data.match(/^data:(.+);base64,(.+)$/);
    if (!matches) return base64Data;
    const mimeType = matches[1];
    const rawData = matches[2];
    await uploadString(storageRef, rawData, 'base64', { contentType: mimeType });
    return await getDownloadURL(storageRef);
  } catch (e) {
    console.error("Base64 upload to storage failed:", e);
    return base64Data;
  }
};

// 3. Real-time Firebase Sync listeners
if (isFirebaseConfigured && db) {
  // Sync Site Settings
  onSnapshot(doc(db, 'settings', 'global'), (snapshot) => {
    if (snapshot.exists()) {
      setLocal('settings', snapshot.data());
      window.dispatchEvent(new Event('aureum_db_update'));
    }
  });

  // Sync Portfolio Showcase
  const portfolioQuery = query(collection(db, 'portfolio'), orderBy('createdAt', 'desc'));
  onSnapshot(portfolioQuery, (snapshot) => {
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    setLocal('projects', list);
    window.dispatchEvent(new Event('aureum_db_update'));
  });

  // Sync Users Accounts
  onSnapshot(collection(db, 'users'), (snapshot) => {
    const list = snapshot.docs.map(d => d.data());
    setLocal('users', list);
    window.dispatchEvent(new Event('aureum_db_update'));
  });

  // Sync Design Requests Briefings
  const requestsQuery = query(collection(db, 'requests'), orderBy('createdAt', 'desc'));
  onSnapshot(requestsQuery, (snapshot) => {
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    setLocal('requests', list);
    window.dispatchEvent(new Event('aureum_db_update'));
  });

  // Sync Chat Sessions
  const chatsQuery = query(collection(db, 'chats'), orderBy('updatedAt', 'desc'));
  onSnapshot(chatsQuery, (snapshot) => {
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    setLocal('chats', list);
    window.dispatchEvent(new Event('aureum_db_update'));
  });

  // Sync Assigned Tasks
  const tasksQuery = query(collection(db, 'tasks'), orderBy('createdAt', 'desc'));
  onSnapshot(tasksQuery, (snapshot) => {
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    setLocal('tasks', list);
    window.dispatchEvent(new Event('aureum_db_update'));
  });
}

// 4. Message dynamic snapshots listeners
let activeMessageListenerUnsub: (() => void) | null = null;
let currentListeningThreadId: string | null = null;

const setupMessageListener = (threadId: string) => {
  if (!db || currentListeningThreadId === threadId) return;
  if (activeMessageListenerUnsub) {
    activeMessageListenerUnsub();
  }
  currentListeningThreadId = threadId;
  const q = query(collection(db, 'chats', threadId, 'messages'), orderBy('createdAt', 'asc'));
  activeMessageListenerUnsub = onSnapshot(q, (snapshot) => {
    const msgs = snapshot.docs.map(doc => doc.data() as ChatMessage);
    setLocal(`messages_${threadId}`, msgs);
    window.dispatchEvent(new Event('aureum_db_update'));
  });
};

// 5. Auth operations
export const mockAuth = {
  onAuthStateChanged: (callback: (user: AppUser | null) => void) => {
    if (isFirebaseConfigured && auth && db) {
      return firebaseOnAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data() as AppUser;
            currentUserSession = userData;
            setLocal('session', userData);
            callback(userData);
          } else {
            const session = getLocal<AppUser | null>('session', null);
            if (session && session.uid === firebaseUser.uid) {
              await setDoc(doc(db, 'users', firebaseUser.uid), session);
              callback(session);
            } else {
              callback(null);
            }
          }
        } else {
          currentUserSession = null;
          setLocal('session', null);
          callback(null);
        }
      });
    }

    authListeners.push(callback);
    callback(currentUserSession);
    return () => {
      const idx = authListeners.indexOf(callback);
      if (idx > -1) authListeners.splice(idx, 1);
    };
  },

  signIn: async (email: string, password: string): Promise<AppUser> => {
    if (isFirebaseConfigured && auth && db) {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, 'users', credential.user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data() as AppUser;
        currentUserSession = userData;
        setLocal('session', userData);
        authListeners.forEach(listener => listener(userData));
        return userData;
      }
      throw new Error("User profile not found in database.");
    }
    
    const users = getLocal<any[]>('users', []);
    const found = users.find(u => 
      ((u.email === email || u.username === email) || (u.role === 'admin' && (email === 'MK@top' || email === 'jekwalajeko2@gmail.com'))) 
      && u.password === password
    );
    if (!found) {
      throw new Error('Invalid email/username or password.');
    }
    
    currentUserSession = found;
    setLocal('session', found);
    authListeners.forEach(listener => listener(found));
    return found;
  },

  registerClient: async (email: string, password: string, name: string): Promise<AppUser> => {
    const uid = 'u_' + Math.random().toString(36).substr(2, 9);
    const mockUser = {
      uid,
      email,
      password,
      name,
      role: 'client' as const,
      createdAt: new Date().toISOString()
    };

    if (isFirebaseConfigured && auth && db) {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      mockUser.uid = credential.user.uid;
      await setDoc(doc(db, 'users', mockUser.uid), mockUser);
    }

    const users = getLocal<any[]>('users', []);
    if (users.some(u => u.email === email)) {
      throw new Error('Email is already registered.');
    }
    users.push(mockUser);
    setLocal('users', users);

    currentUserSession = mockUser;
    setLocal('session', mockUser);
    authListeners.forEach(listener => listener(mockUser));
    return mockUser;
  },

  signInDirect: async (role: 'client' | 'admin' | 'art-director' | 'designer' | 'accountant', customEmail?: string, customName?: string) => {
    let mockUser: any;
    const users = getLocal<any[]>('users', []);
    const found = users.find(u => u.role === role);
    if (found) {
      mockUser = found;
    } else {
      mockUser = {
        uid: 'u_' + role + '_' + Math.random().toString(36).substr(2, 5),
        email: customEmail || `${role}@agency.com`,
        password: `${role}_pass`,
        name: customName || `Marcus Gray (${role})`,
        role,
        createdAt: new Date().toISOString()
      };
      users.push(mockUser);
      setLocal('users', users);
    }

    if (isFirebaseConfigured && auth && db) {
      try {
        const credential = await signInAnonymously(auth);
        mockUser.uid = credential.user.uid;
        await setDoc(doc(db, 'users', mockUser.uid), mockUser);
      } catch (err) {
        console.error("Firebase auth signin failed:", err);
      }
    }
    
    currentUserSession = mockUser;
    setLocal('session', mockUser);
    authListeners.forEach(listener => listener(mockUser));
    return mockUser;
  },

  signInWithGoogle: async (): Promise<AppUser> => {
    if (isFirebaseConfigured && auth && db) {
      const provider = new GoogleAuthProvider();
      const credential = await signInWithPopup(auth, provider);
      const userDoc = await getDoc(doc(db, 'users', credential.user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data() as AppUser;
        currentUserSession = userData;
        setLocal('session', userData);
        authListeners.forEach(listener => listener(userData));
        return userData;
      } else {
        const newUser: AppUser = {
          uid: credential.user.uid,
          email: credential.user.email || 'google_user@gmail.com',
          name: credential.user.displayName || 'Google User',
          role: 'client',
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'users', credential.user.uid), newUser);
        currentUserSession = newUser;
        setLocal('session', newUser);
        authListeners.forEach(listener => listener(newUser));
        return newUser;
      }
    }

    const users = getLocal<any[]>('users', []);
    let googleUser = users.find(u => u.email === 'google_user@gmail.com');
    if (!googleUser) {
      googleUser = {
        uid: 'u_google_' + Math.random().toString(36).substr(2, 5),
        email: 'google_user@gmail.com',
        name: 'Julian Sterling (Google)',
        role: 'client',
        createdAt: new Date().toISOString(),
        password: 'google_mock_pass'
      };
      users.push(googleUser);
      setLocal('users', users);
    }

    currentUserSession = googleUser;
    setLocal('session', googleUser);
    authListeners.forEach(listener => listener(googleUser));
    return googleUser;
  },

  signOut: async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
    }
    currentUserSession = null;
    setLocal('session', null);
    authListeners.forEach(listener => listener(null));
  }
};

// 6. DB operations
export const mockDatabase = {
  getSettings: (): SiteSettings => {
    return getLocal<SiteSettings>('settings', defaultSettings);
  },

  updateSettings: async (settings: Partial<SiteSettings>) => {
    const orig = getLocal<SiteSettings>('settings', defaultSettings);
    const updated = { ...orig, ...settings };
    
    if (isFirebaseConfigured && db && storage) {
      try {
        if (settings.logoUrl && settings.logoUrl.startsWith('data:')) {
          updated.logoUrl = await uploadBase64(settings.logoUrl, 'settings/logo');
        }
        if (settings.coverUrl && settings.coverUrl.startsWith('data:')) {
          updated.coverUrl = await uploadBase64(settings.coverUrl, 'settings/cover');
        }
        await setDoc(doc(db, 'settings', 'global'), updated);
      } catch (err) {
        console.error("Firestore settings update failed:", err);
      }
    }
    
    setLocal('settings', updated);
    window.dispatchEvent(new Event('aureum_db_update'));
  },

  getProjects: (): PortfolioProject[] => {
    return getLocal<PortfolioProject[]>('projects', defaultProjects);
  },

  addProject: async (proj: Omit<PortfolioProject, 'id' | 'createdAt'>) => {
    const arr = getLocal<PortfolioProject[]>('projects', defaultProjects);
    const newProj: PortfolioProject = {
      ...proj,
      id: 'p_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    
    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'portfolio', newProj.id), newProj);
      } catch (err) {
        console.error("Firestore addProject failed:", err);
      }
    }
    
    arr.unshift(newProj);
    setLocal('projects', arr);
    window.dispatchEvent(new Event('aureum_db_update'));
    return newProj;
  },

  updateProject: async (id: string, updatedFields: Partial<PortfolioProject>) => {
    const arr = getLocal<PortfolioProject[]>('projects', defaultProjects);
    const idx = arr.findIndex(p => p.id === id);
    if (idx > -1) {
      arr[idx] = { ...arr[idx], ...updatedFields };
      setLocal('projects', arr);
      
      if (isFirebaseConfigured && db) {
        try {
          await setDoc(doc(db, 'portfolio', id), arr[idx]);
        } catch (err) {
          console.error("Firestore updateProject failed:", err);
        }
      }
      window.dispatchEvent(new Event('aureum_db_update'));
    }
  },

  deleteProject: async (id: string) => {
    const arr = getLocal<PortfolioProject[]>('projects', defaultProjects);
    const filtered = arr.filter(p => p.id !== id);
    setLocal('projects', filtered);
    
    if (isFirebaseConfigured && db) {
      try {
        await deleteDoc(doc(db, 'portfolio', id));
      } catch (err) {
        console.error("Firestore deleteProject failed:", err);
      }
    }
    window.dispatchEvent(new Event('aureum_db_update'));
  },

  getUsers: (): AppUser[] => {
    return getLocal<AppUser[]>('users', []);
  },

  addUser: async (user: AppUser) => {
    const arr = getLocal<AppUser[]>('users', []);
    arr.push(user);
    setLocal('users', arr);
    
    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'users', user.uid), user);
      } catch (err) {
        console.error("Firestore addUser failed:", err);
      }
    }
    window.dispatchEvent(new Event('aureum_db_update'));
  },

  deleteUser: async (uid: string) => {
    const arr = getLocal<AppUser[]>('users', []);
    const filtered = arr.filter(u => u.uid !== uid);
    setLocal('users', filtered);
    
    if (isFirebaseConfigured && db) {
      try {
        await deleteDoc(doc(db, 'users', uid));
      } catch (err) {
        console.error("Firestore deleteUser failed:", err);
      }
    }
    window.dispatchEvent(new Event('aureum_db_update'));
  },

  updateUser: async (uid: string, updatedFields: Partial<AppUser & { password?: string }>) => {
    const arr = getLocal<any[]>('users', []);
    const idx = arr.findIndex(u => u.uid === uid);
    if (idx > -1) {
      arr[idx] = { ...arr[idx], ...updatedFields };
      setLocal('users', arr);
      
      const currentSession = getLocal<any>('session', null);
      if (currentSession && currentSession.uid === uid) {
        const updatedSession = { ...currentSession, ...updatedFields };
        setLocal('session', updatedSession);
        currentUserSession = updatedSession;
        authListeners.forEach(listener => listener(updatedSession));
      }

      if (isFirebaseConfigured && db) {
        try {
          await setDoc(doc(db, 'users', uid), arr[idx]);
        } catch (err) {
          console.error("Firestore updateUser failed:", err);
        }
      }
      window.dispatchEvent(new Event('aureum_db_update'));
    }
  },

  getRequests: (): DesignRequest[] => {
    return getLocal<DesignRequest[]>('requests', []);
  },

  addRequest: async (req: Omit<DesignRequest, 'id' | 'createdAt' | 'updatedAt'>) => {
    const arr = getLocal<DesignRequest[]>('requests', []);
    const newReq: DesignRequest = {
      ...req,
      id: 'req_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      paymentStatus: 'unpaid'
    };
    
    arr.unshift(newReq);
    setLocal('requests', arr);

    // Chat threads provisioning
    const threads = getLocal<ChatThread[]>('chats', []);
    const threadId = `thread_${req.clientUid}`;
    const threadExists = threads.some(t => t.clientUid === req.clientUid);
    
    let threadData: ChatThread;
    if (!threadExists) {
      threadData = {
        id: threadId,
        clientUid: req.clientUid,
        clientName: req.clientName,
        lastMessage: `Submitted design brief: ${req.companyName}`,
        updatedAt: new Date().toISOString(),
        unreadCount: 1
      };
      threads.unshift(threadData);
      setLocal('chats', threads);

      const msgsKey = `messages_thread_${req.clientUid}`;
      const defaultMsgs: ChatMessage[] = [
        {
          id: 'welcome_m',
          senderId: 'system',
          senderName: 'Aureum Concierge',
          text: `Aureum is delighted to receive your boutique request to compile: "${req.companyName}" (${req.designType}). A dedicated executive has been informed. Let us chat here.`,
          createdAt: new Date().toISOString()
        }
      ];
      setLocal(msgsKey, defaultMsgs);
      
      if (isFirebaseConfigured && db) {
        try {
          await setDoc(doc(db, 'chats', threadId), threadData);
          await setDoc(doc(db, 'chats', threadId, 'messages', 'welcome_m'), defaultMsgs[0]);
        } catch (err) {
          console.error("Firestore chat provisioning failed:", err);
        }
      }
    } else {
      const idx = threads.findIndex(t => t.clientUid === req.clientUid);
      if (idx > -1) {
        threads[idx].lastMessage = `Updated request: ${req.companyName}`;
        threads[idx].updatedAt = new Date().toISOString();
        threads[idx].unreadCount += 1;
        threadData = threads.splice(idx, 1)[0];
        threads.unshift(threadData);
        setLocal('chats', threads);
        
        if (isFirebaseConfigured && db) {
          try {
            await setDoc(doc(db, 'chats', threadId), threadData);
          } catch (err) {
            console.error("Firestore chat update failed:", err);
          }
        }
      }
    }

    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'requests', newReq.id), newReq);
      } catch (err) {
        console.error("Firestore addRequest failed:", err);
      }
    }

    window.dispatchEvent(new Event('aureum_db_update'));
    return newReq;
  },

  updateRequestStatus: async (requestId: string, status: DesignRequest['status']) => {
    const arr = getLocal<DesignRequest[]>('requests', []);
    const idx = arr.findIndex(r => r.id === requestId);
    if (idx > -1) {
      arr[idx].status = status;
      arr[idx].updatedAt = new Date().toISOString();
      setLocal('requests', arr);

      const clientUid = arr[idx].clientUid;
      const msgsKey = `messages_thread_${clientUid}`;
      const msgs = getLocal<ChatMessage[]>(msgsKey, []);
      const newSysMsg = {
        id: 'sys_' + Math.random().toString(36).substr(2, 9),
        senderId: 'system',
        senderName: 'Aureum Update',
        text: `Design state updated: ${status.toUpperCase()} by Art Direction.`,
        createdAt: new Date().toISOString()
      };
      msgs.push(newSysMsg);
      setLocal(msgsKey, msgs);

      if (isFirebaseConfigured && db) {
        try {
          await updateDoc(doc(db, 'requests', requestId), { status, updatedAt: arr[idx].updatedAt });
          await setDoc(doc(db, 'chats', `thread_${clientUid}`, 'messages', newSysMsg.id), newSysMsg);
          await updateDoc(doc(db, 'chats', `thread_${clientUid}`), {
            lastMessage: `Design state updated: ${status.toUpperCase()}`,
            updatedAt: new Date().toISOString()
          });
        } catch (err) {
          console.error("Firestore updateRequestStatus failed:", err);
        }
      }

      triggerSimulationNotification(
        `Aureum Studio Update`,
        `Your design brief status for "${arr[idx].companyName}" has been updated to "${status.toUpperCase()}"`
      );
      window.dispatchEvent(new Event('aureum_db_update'));
    }
  },

  updateRequestFinance: async (requestId: string, price: number, paymentStatus: 'unpaid' | 'paid', invoiceGenerated?: boolean) => {
    const arr = getLocal<DesignRequest[]>('requests', []);
    const idx = arr.findIndex(r => r.id === requestId);
    if (idx > -1) {
      arr[idx].price = price;
      arr[idx].paymentStatus = paymentStatus;
      if (invoiceGenerated !== undefined) {
        arr[idx].invoiceGenerated = invoiceGenerated;
      }
      arr[idx].updatedAt = new Date().toISOString();
      setLocal('requests', arr);

      if (isFirebaseConfigured && db) {
        try {
          const updateData: any = { price, paymentStatus, updatedAt: arr[idx].updatedAt };
          if (invoiceGenerated !== undefined) {
            updateData.invoiceGenerated = invoiceGenerated;
          }
          await updateDoc(doc(db, 'requests', requestId), updateData);
        } catch (err) {
          console.error("Firestore updateRequestFinance failed:", err);
        }
      }
      window.dispatchEvent(new Event('aureum_db_update'));
    }
  },

  getChatThreads: (): ChatThread[] => {
    return getLocal<ChatThread[]>('chats', []);
  },

  getChatMessages: (threadId: string): ChatMessage[] => {
    const key = `messages_${threadId}`;
    if (isFirebaseConfigured && db) {
      setupMessageListener(threadId);
    }
    return getLocal<ChatMessage[]>(key, []);
  },

  addChatMessage: async (threadId: string, clientUid: string, senderId: string, senderName: string, text: string) => {
    const key = `messages_${threadId}`;
    const msgs = getLocal<ChatMessage[]>(key, []);
    const newMsg: ChatMessage = {
      id: 'm_' + Math.random().toString(36).substr(2, 9),
      senderId,
      senderName,
      text,
      createdAt: new Date().toISOString()
    };
    msgs.push(newMsg);
    setLocal(key, msgs);

    const threads = getLocal<ChatThread[]>('chats', []);
    const idx = threads.findIndex(t => t.id === threadId);
    let threadData: ChatThread;
    
    if (idx > -1) {
      threads[idx].lastMessage = text;
      threads[idx].updatedAt = new Date().toISOString();
      if (senderId === clientUid) {
        threads[idx].unreadCount += 1;
      }
      threadData = threads.splice(idx, 1)[0];
      threads.unshift(threadData);
      setLocal('chats', threads);
    } else {
      threadData = {
        id: threadId,
        clientUid: clientUid,
        clientName: senderId === clientUid ? senderName : 'Aureum Client',
        lastMessage: text,
        updatedAt: new Date().toISOString(),
        unreadCount: senderId === clientUid ? 1 : 0
      };
      threads.unshift(threadData);
      setLocal('chats', threads);
    }

    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'chats', threadId, 'messages', newMsg.id), newMsg);
        await setDoc(doc(db, 'chats', threadId), threadData);
      } catch (err) {
        console.error("Firestore addChatMessage failed:", err);
      }
    }

    if (senderId !== clientUid) {
      triggerSimulationNotification(`New message from ${senderName}`, text);
    } else {
      triggerSimulationNotification(`Client Message from ${senderName}`, text);
    }

    window.dispatchEvent(new Event('aureum_db_update'));
    return newMsg;
  },

  resetUnreadCount: async (threadId: string) => {
    const threads = getLocal<ChatThread[]>('chats', []);
    const idx = threads.findIndex(t => t.id === threadId);
    if (idx > -1) {
      threads[idx].unreadCount = 0;
      setLocal('chats', threads);
      
      if (isFirebaseConfigured && db) {
        try {
          await updateDoc(doc(db, 'chats', threadId), { unreadCount: 0 });
        } catch (err) {
          console.error("Firestore resetUnreadCount failed:", err);
        }
      }
      window.dispatchEvent(new Event('aureum_db_update'));
    }
  },

  // Task allocations
  getTasks: (): DesignTask[] => {
    return getLocal<DesignTask[]>('tasks', []);
  },

  addTask: async (task: Omit<DesignTask, 'id' | 'createdAt' | 'updatedAt'>) => {
    const arr = getLocal<DesignTask[]>('tasks', []);
    const newT: DesignTask = {
      ...task,
      id: 'task_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'tasks', newT.id), newT);
      } catch (err) {
        console.error("Firestore addTask failed:", err);
      }
    }
    
    arr.unshift(newT);
    setLocal('tasks', arr);
    window.dispatchEvent(new Event('aureum_db_update'));
    return newT;
  },

  updateTaskStatus: async (taskId: string, status: DesignTask['status'], workLink?: string, workName?: string) => {
    const arr = getLocal<DesignTask[]>('tasks', []);
    const idx = arr.findIndex(t => t.id === taskId);
    if (idx > -1) {
      arr[idx].status = status;
      arr[idx].updatedAt = new Date().toISOString();
      if (workLink) arr[idx].submittedWorkLink = workLink;
      if (workName) arr[idx].submittedWorkName = workName;
      setLocal('tasks', arr);

      if (isFirebaseConfigured && db) {
        try {
          const updates: any = { status, updatedAt: arr[idx].updatedAt };
          if (workLink) updates.submittedWorkLink = workLink;
          if (workName) updates.submittedWorkName = workName;
          await updateDoc(doc(db, 'tasks', taskId), updates);
        } catch (err) {
          console.error("Firestore updateTaskStatus failed:", err);
        }
      }
      window.dispatchEvent(new Event('aureum_db_update'));
    }
  },

  subscribe: (callback: () => void) => {
    window.addEventListener('aureum_db_update', callback);
    return () => {
      window.removeEventListener('aureum_db_update', callback);
    };
  }
};

// 7. Simulated Notification Callback Registry
let notificationCallback: ((title: string, body: string) => void) | null = null;
export const onSimulatedNotification = (cb: (title: string, body: string) => void) => {
  notificationCallback = cb;
};

const triggerSimulationNotification = (title: string, body: string) => {
  if (notificationCallback) {
    notificationCallback(title, body);
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/favicon.ico' });
  }
};

// 8. FCM Token Acquisition Permissions
export const requestFcmPermission = async (userId: string) => {
  if (!isFirebaseConfigured || !app || !db) return;
  try {
    const { getMessaging, getToken } = await import('firebase/messaging');
    const messagingInstance = getMessaging(app);
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const token = await getToken(messagingInstance);
      if (token) {
        await updateDoc(doc(db, 'users', userId), { fcmToken: token });
        
        // sync local registry
        const users = getLocal<AppUser[]>('users', []);
        const idx = users.findIndex(u => u.uid === userId);
        if (idx > -1) {
          users[idx].fcmToken = token;
          setLocal('users', users);
          window.dispatchEvent(new Event('aureum_db_update'));
        }
      }
    }
  } catch (err) {
    console.warn("FCM Token acquisition failed or messaging not supported on this browser:", err);
  }
};

// Fallback Firestore Client Error helper
export interface FirestoreErrorInfo {
  code: string;
  message: string;
  schemaValidations?: string[];
}

export const handleFirestoreError = (err: any): never => {
  const info: FirestoreErrorInfo = {
    code: err?.code || 'unknown-error',
    message: err?.message || 'A Firestore permission rule or layout error occurred.'
  };
  throw new Error(JSON.stringify(info));
};
