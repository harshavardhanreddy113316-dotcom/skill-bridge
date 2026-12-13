import React, { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react';
import { getRoadmap } from '../data/roadmaps';
import type {
  NodeStatus,
  RoadmapNode,
  SavedBook,
  SavedResource,
  SkillCategory,
  Topic,
  TopicStatus,
  UserProfile,
  UserProgress,
} from '../types';

export interface AppState {
  userProfile: UserProfile | null;
  userProgress: Record<SkillCategory, UserProgress>;
  currentSkill: SkillCategory | null;
  currentRoadmap: RoadmapNode[];
  currentTopic: Topic | null;
  savedResources: SavedResource[];
  savedBooks: SavedBook[];
  isLoading: boolean;
}

type AppAction =
  | { type: 'SET_USER_PROFILE'; payload: UserProfile }
  | { type: 'UPDATE_USER_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'SET_CURRENT_SKILL'; payload: SkillCategory | null }
  | { type: 'SET_CURRENT_ROADMAP'; payload: RoadmapNode[] }
  | { type: 'SET_CURRENT_TOPIC'; payload: Topic | null }
  | { type: 'UPDATE_TOPIC_STATUS'; payload: { skillId: SkillCategory; topicId: string; status: TopicStatus } }
  | { type: 'UPDATE_NODE_STATUS'; payload: { skillId: SkillCategory; nodeId: string; status: NodeStatus } }
  | { type: 'ADD_SAVED_RESOURCE'; payload: SavedResource }
  | { type: 'REMOVE_SAVED_RESOURCE'; payload: string }
  | { type: 'ADD_SAVED_BOOK'; payload: SavedBook }
  | { type: 'REMOVE_SAVED_BOOK'; payload: string }
  | { type: 'LOAD_FROM_STORAGE'; payload: Partial<AppState> }
  | { type: 'RESET_SKILL_PROGRESS'; payload: SkillCategory }
  | { type: 'SET_LOADING'; payload: boolean };

const skillIds: SkillCategory[] = [
  'ai-ml',
  'python',
  'web-dev',
  'cybersecurity',
  'data-science',
  'ui-ux',
  'mobile-dev',
  'linux-os',
  'cloud-devops',
  'electronics-iot',
  'game-dev',
  'blockchain-web3',
];

const today = () => new Date().toISOString().split('T')[0];

// Consecutive-day streak based on the last real activity date. A first
// activity starts the streak at 1; same-day activity keeps it; a gap of more
// than one day restarts it.
const nextStreak = (lastActiveDate: string | undefined, currentStreak: number): number => {
  if (!lastActiveDate) return 1;
  if (lastActiveDate === today()) return Math.max(currentStreak, 1);
  const days = Math.round((Date.parse(today()) - Date.parse(lastActiveDate)) / 86_400_000);
  return days === 1 ? Math.max(currentStreak, 1) + 1 : 1;
};

const createInitialProgressForSkill = (skillId: SkillCategory): UserProgress => ({
  userId: 'guest',
  skillId,
  roadmapNodes: {},
  topics: {},
  topicUpdatedAt: {},
  completedTopics: [],
  inProgressTopics: [],
  bookmarkedResources: [],
  bookmarkedBooks: [],
  startedProjects: {},
  totalLearningHours: 0,
  streakDays: 0,
  lastActiveDate: today(),
  startedAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export const createInitialProgress = (): Record<SkillCategory, UserProgress> => {
  const progress = {} as Record<SkillCategory, UserProgress>;
  for (const skillId of skillIds) {
    progress[skillId] = createInitialProgressForSkill(skillId);
  }
  return progress;
};

const getDefaultRoadmap = (skillId: SkillCategory): RoadmapNode[] => getRoadmap(skillId);

const recomputeRoadmap = (
  _skillId: SkillCategory,
  roadmap: RoadmapNode[],
  progress: UserProgress,
): RoadmapNode[] => {
  const byId = new Map(roadmap.map((node) => [node.id, node]));

  // Materialize topic statuses first: keep explicit learner choices, then
  // unlock the next topic inside a stage when the previous one is completed.
  const topicsById = new Map<string, Topic[]>();
  for (const node of roadmap) {
    const topics: Topic[] = node.topics.map((topic) => ({
      ...topic,
      status: progress.topics[topic.id] ?? 'locked',
    }));
    for (let i = 1; i < topics.length; i++) {
      if (!progress.topics[topics[i].id] && topics[i - 1].status === 'completed') {
        topics[i] = { ...topics[i], status: 'available' };
      }
    }
    topicsById.set(node.id, topics);
  }

  // Resolve stage statuses from the declared prerequisites rather than from
  // array order, so the graph and the unlock rules agree.
  const statusById = new Map<string, NodeStatus>();
  const resolveStatus = (id: string, visiting: Set<string>): NodeStatus => {
    const cached = statusById.get(id);
    if (cached) return cached;
    const node = byId.get(id);
    const topics = topicsById.get(id);
    if (!node || !topics || visiting.has(id)) return 'locked';

    visiting.add(id);
    const allCompleted = topics.length > 0 && topics.every((t) => t.status === 'completed');
    const anyActive = topics.some((t) => t.status === 'completed' || t.status === 'in-progress');
    let status: NodeStatus;
    if (allCompleted) {
      status = 'completed';
    } else if (anyActive) {
      status = 'in-progress';
    } else {
      const prerequisites = node.prerequisites.filter((prereq) => byId.has(prereq));
      status = prerequisites.every((prereq) => resolveStatus(prereq, visiting) === 'completed')
        ? 'available'
        : 'locked';
    }
    visiting.delete(id);
    statusById.set(id, status);
    return status;
  };
  roadmap.forEach((node) => resolveStatus(node.id, new Set()));

  return roadmap.map((node) => {
    const topics = topicsById.get(node.id) ?? node.topics;
    const status = statusById.get(node.id) ?? 'locked';

    // Once a stage is open, its first remaining locked topic becomes available.
    if (status === 'available' || status === 'in-progress') {
      const firstLocked = topics.findIndex((topic) => topic.status === 'locked');
      if (firstLocked !== -1) {
        topics[firstLocked] = { ...topics[firstLocked], status: 'available' };
      }
    }

    return { ...node, status, topics };
  });
};

const mergeProgress = (stored: unknown): Record<SkillCategory, UserProgress> => {
  const base = createInitialProgress();
  if (!stored || typeof stored !== 'object') return base;
  const record = stored as Record<string, Partial<UserProgress>>;
  for (const skillId of skillIds) {
    const p = record[skillId];
    if (!p || typeof p !== 'object') continue;
    base[skillId] = {
      ...base[skillId],
      ...p,
      skillId,
      roadmapNodes: typeof p.roadmapNodes === 'object' && p.roadmapNodes ? p.roadmapNodes as Record<string, NodeStatus> : {},
      topics: typeof p.topics === 'object' && p.topics ? p.topics as Record<string, TopicStatus> : {},
      topicUpdatedAt: typeof p.topicUpdatedAt === 'object' && p.topicUpdatedAt
        ? Object.fromEntries(Object.entries(p.topicUpdatedAt).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
        : {},
      completedTopics: Array.isArray(p.completedTopics) ? p.completedTopics.filter((x): x is string => typeof x === 'string') : [],
      inProgressTopics: Array.isArray(p.inProgressTopics) ? p.inProgressTopics.filter((x): x is string => typeof x === 'string') : [],
      bookmarkedResources: Array.isArray(p.bookmarkedResources) ? p.bookmarkedResources.filter((x): x is string => typeof x === 'string') : [],
      bookmarkedBooks: Array.isArray(p.bookmarkedBooks) ? p.bookmarkedBooks.filter((x): x is string => typeof x === 'string') : [],
      startedProjects: typeof p.startedProjects === 'object' && p.startedProjects ? p.startedProjects : {},
      totalLearningHours: typeof p.totalLearningHours === 'number' ? p.totalLearningHours : 0,
      streakDays: typeof p.streakDays === 'number' ? p.streakDays : 0,
      lastActiveDate: typeof p.lastActiveDate === 'string' ? p.lastActiveDate : today(),
      startedAt: typeof p.startedAt === 'string' ? p.startedAt : base[skillId].startedAt,
      updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : base[skillId].updatedAt,
    };
  }
  return base;
};

const initialState: AppState = {
  userProfile: null,
  userProgress: createInitialProgress(),
  currentSkill: null,
  currentRoadmap: [],
  currentTopic: null,
  savedResources: [],
  savedBooks: [],
  isLoading: true,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER_PROFILE':
      return { ...state, userProfile: action.payload, isLoading: false };

    case 'UPDATE_USER_PROFILE':
      return {
        ...state,
        userProfile: state.userProfile
          ? { ...state.userProfile, ...action.payload, updatedAt: new Date().toISOString() }
          : null,
      };

    case 'SET_CURRENT_SKILL':
      return { ...state, currentSkill: action.payload };

    case 'SET_CURRENT_ROADMAP':
      return { ...state, currentRoadmap: action.payload };

    case 'SET_CURRENT_TOPIC':
      return { ...state, currentTopic: action.payload };

    case 'UPDATE_TOPIC_STATUS': {
      const { skillId, topicId, status } = action.payload;
      const prev = state.userProgress[skillId] ?? createInitialProgressForSkill(skillId);
      const topics = { ...prev.topics, [topicId]: status };
      const topicUpdatedAt = { ...prev.topicUpdatedAt, [topicId]: new Date().toISOString() };

      const completedTopics = status === 'completed'
        ? Array.from(new Set([...prev.completedTopics, topicId]))
        : prev.completedTopics.filter((t) => t !== topicId);

      const inProgressTopics = status === 'in-progress'
        ? Array.from(new Set([...prev.inProgressTopics.filter((t) => t !== topicId), topicId]))
        : prev.inProgressTopics.filter((t) => t !== topicId);

      // compute hours from roadmap if available
      const roadmap = state.currentSkill === skillId && state.currentRoadmap.length > 0
        ? state.currentRoadmap
        : getDefaultRoadmap(skillId);
      let totalLearningHours = 0;
      for (const node of roadmap) {
        for (const t of node.topics) {
          const s = topics[t.id] ?? t.status;
          if (s === 'completed') totalLearningHours += t.estimatedHours;
        }
      }

      // Track the streak on the profile so it survives switching roadmaps.
      const streakDays = nextStreak(state.userProfile?.lastActiveDate, state.userProfile?.streakDays ?? 0);

      const nextProgress: UserProgress = {
        ...prev,
        topics,
        topicUpdatedAt,
        completedTopics,
        inProgressTopics,
        totalLearningHours,
        streakDays,
        lastActiveDate: today(),
        updatedAt: new Date().toISOString(),
      };

      const nextRoadmap = recomputeRoadmap(skillId, roadmap, nextProgress);

      // sync node statuses into progress
      const roadmapNodes: Record<string, NodeStatus> = { ...nextProgress.roadmapNodes };
      for (const node of nextRoadmap) {
        roadmapNodes[node.id] = node.status;
      }
      nextProgress.roadmapNodes = roadmapNodes;

      const updatedState: AppState = {
        ...state,
        userProgress: { ...state.userProgress, [skillId]: nextProgress },
        ...(state.userProfile
          ? {
              userProfile: {
                ...state.userProfile,
                streakDays,
                lastActiveDate: today(),
                updatedAt: new Date().toISOString(),
              },
            }
          : {}),
      };

      if (state.currentSkill === skillId) {
        updatedState.currentRoadmap = nextRoadmap;
        const updatedTopic = nextRoadmap.flatMap((n) => n.topics).find((t) => t.id === topicId) ?? null;
        if (state.currentTopic?.id === topicId) {
          updatedState.currentTopic = updatedTopic ?? { ...state.currentTopic, status };
        }
      }

      return updatedState;
    }

    case 'UPDATE_NODE_STATUS': {
      const { skillId, nodeId, status } = action.payload;
      const prev = state.userProgress[skillId] ?? createInitialProgressForSkill(skillId);
      const nextProgress: UserProgress = {
        ...prev,
        roadmapNodes: { ...prev.roadmapNodes, [nodeId]: status },
        updatedAt: new Date().toISOString(),
      };
      return {
        ...state,
        userProgress: { ...state.userProgress, [skillId]: nextProgress },
        currentRoadmap: state.currentSkill === skillId
          ? state.currentRoadmap.map((node) => (node.id === nodeId ? { ...node, status } : node))
          : state.currentRoadmap,
      };
    }

    case 'ADD_SAVED_RESOURCE': {
      const exists = state.savedResources.some((r) => r.id === action.payload.id);
      const savedResources = exists
        ? state.savedResources.map((r) => (r.id === action.payload.id ? action.payload : r))
        : [...state.savedResources, action.payload];
      const skillProgress = state.userProgress[action.payload.skillId] ?? createInitialProgressForSkill(action.payload.skillId);
      return {
        ...state,
        savedResources,
        userProgress: {
          ...state.userProgress,
          [action.payload.skillId]: {
            ...skillProgress,
            bookmarkedResources: Array.from(new Set([...skillProgress.bookmarkedResources, action.payload.resourceId])),
          },
        },
      };
    }

    case 'REMOVE_SAVED_RESOURCE': {
      const removed = state.savedResources.find((r) => r.id === action.payload);
      const savedResources = state.savedResources.filter((r) => r.id !== action.payload);
      if (!removed) return { ...state, savedResources };
      const skillProgress = state.userProgress[removed.skillId];
      if (!skillProgress) return { ...state, savedResources };
      return {
        ...state,
        savedResources,
        userProgress: {
          ...state.userProgress,
          [removed.skillId]: {
            ...skillProgress,
            bookmarkedResources: skillProgress.bookmarkedResources.filter((id) => id !== removed.resourceId),
          },
        },
      };
    }

    case 'ADD_SAVED_BOOK': {
      const exists = state.savedBooks.some((b) => b.id === action.payload.id);
      const savedBooks = exists
        ? state.savedBooks.map((b) => (b.id === action.payload.id ? action.payload : b))
        : [...state.savedBooks, action.payload];
      const skillProgress = state.userProgress[action.payload.skillId] ?? createInitialProgressForSkill(action.payload.skillId);
      return {
        ...state,
        savedBooks,
        userProgress: {
          ...state.userProgress,
          [action.payload.skillId]: {
            ...skillProgress,
            bookmarkedBooks: Array.from(new Set([...skillProgress.bookmarkedBooks, action.payload.bookId])),
          },
        },
      };
    }

    case 'REMOVE_SAVED_BOOK': {
      const removed = state.savedBooks.find((b) => b.id === action.payload);
      const savedBooks = state.savedBooks.filter((b) => b.id !== action.payload);
      if (!removed) return { ...state, savedBooks };
      const skillProgress = state.userProgress[removed.skillId];
      if (!skillProgress) return { ...state, savedBooks };
      return {
        ...state,
        savedBooks,
        userProgress: {
          ...state.userProgress,
          [removed.skillId]: {
            ...skillProgress,
            bookmarkedBooks: skillProgress.bookmarkedBooks.filter((id) => id !== removed.bookId),
          },
        },
      };
    }

    case 'LOAD_FROM_STORAGE': {
      const payload = action.payload;
      return {
        ...state,
        ...payload,
        userProgress: mergeProgress(payload.userProgress),
        savedResources: Array.isArray(payload.savedResources) ? payload.savedResources : [],
        savedBooks: Array.isArray(payload.savedBooks) ? payload.savedBooks : [],
        isLoading: false,
      };
    }

    case 'RESET_SKILL_PROGRESS': {
      const skillId = action.payload;
      const current = state.userProgress[skillId] ?? createInitialProgressForSkill(skillId);
      // Resetting learning progress should not silently remove saved resources or books.
      const reset = {
        ...createInitialProgressForSkill(skillId),
        bookmarkedResources: current.bookmarkedResources,
        bookmarkedBooks: current.bookmarkedBooks,
      };
      const nextProgress = { ...state.userProgress, [skillId]: reset };
      const nextRoadmap = state.currentSkill === skillId ? recomputeRoadmap(skillId, getDefaultRoadmap(skillId), reset) : state.currentRoadmap;
      return {
        ...state,
        userProgress: nextProgress,
        currentRoadmap: nextRoadmap,
        currentTopic: state.currentSkill === skillId ? null : state.currentTopic,
      };
    }

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    default:
      return state;
  }
}

interface AppActions {
  initializeApp: () => void;
  completeOnboarding: (profile: UserProfile) => void;
  selectSkill: (skillId: SkillCategory) => void;
  selectTopic: (topic: Topic | null) => void;
  updateTopicStatus: (skillId: SkillCategory, topicId: string, status: TopicStatus) => void;
  updateNodeStatus: (skillId: SkillCategory, nodeId: string, status: NodeStatus) => void;
  saveResource: (resource: SavedResource) => void;
  unsaveResource: (id: string) => void;
  saveBook: (book: SavedBook) => void;
  unsaveBook: (id: string) => void;
  resetSkillProgress: (skillId: SkillCategory) => void;
  getProgress: (skillId: SkillCategory) => UserProgress;
  getOverallProgress: () => { completed: number; inProgress: number; totalHours: number; skills: number };
  updateUserProfile: (profile: Partial<UserProfile>) => void;
}

export interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  actions: AppActions;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('skillbridge-state');
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<AppState>;
        dispatch({ type: 'LOAD_FROM_STORAGE', payload: parsed });
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } catch (e) {
      console.warn('Failed to load from localStorage:', e);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  useEffect(() => {
    if (state.isLoading) return;
    try {
      const storageData = {
        userProfile: state.userProfile,
        userProgress: state.userProgress,
        savedResources: state.savedResources,
        savedBooks: state.savedBooks,
      };
      localStorage.setItem('skillbridge-state', JSON.stringify(storageData));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  }, [state.userProfile, state.userProgress, state.savedResources, state.savedBooks, state.isLoading]);

  const actions: AppActions = {
    initializeApp: () => {
      dispatch({ type: 'SET_LOADING', payload: false });
    },
    completeOnboarding: (profile: UserProfile) => {
      dispatch({
        type: 'SET_USER_PROFILE',
        payload: { ...profile, createdAt: profile.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() },
      });
    },
    selectSkill: (skillId: SkillCategory) => {
      const roadmap = getDefaultRoadmap(skillId);
      const progress = state.userProgress[skillId] ?? createInitialProgressForSkill(skillId);
      const updatedRoadmap = recomputeRoadmap(skillId, roadmap, progress);
      dispatch({ type: 'SET_CURRENT_SKILL', payload: skillId });
      dispatch({ type: 'SET_CURRENT_ROADMAP', payload: updatedRoadmap });
    },
    selectTopic: (topic: Topic | null) => {
      dispatch({ type: 'SET_CURRENT_TOPIC', payload: topic });
    },
    updateTopicStatus: (skillId: SkillCategory, topicId: string, status: TopicStatus) => {
      dispatch({ type: 'UPDATE_TOPIC_STATUS', payload: { skillId, topicId, status } });
    },
    updateNodeStatus: (skillId: SkillCategory, nodeId: string, status: NodeStatus) => {
      dispatch({ type: 'UPDATE_NODE_STATUS', payload: { skillId, nodeId, status } });
    },
    saveResource: (resource: SavedResource) => {
      dispatch({ type: 'ADD_SAVED_RESOURCE', payload: resource });
    },
    unsaveResource: (id: string) => {
      dispatch({ type: 'REMOVE_SAVED_RESOURCE', payload: id });
    },
    saveBook: (book: SavedBook) => {
      dispatch({ type: 'ADD_SAVED_BOOK', payload: book });
    },
    unsaveBook: (id: string) => {
      dispatch({ type: 'REMOVE_SAVED_BOOK', payload: id });
    },
    resetSkillProgress: (skillId: SkillCategory) => {
      dispatch({ type: 'RESET_SKILL_PROGRESS', payload: skillId });
    },
    getProgress: (skillId: SkillCategory) => {
      return state.userProgress[skillId] ?? createInitialProgressForSkill(skillId);
    },
    getOverallProgress: () => {
      let completed = 0;
      let inProgress = 0;
      let totalHours = 0;
      const skills = Object.keys(state.userProgress).length;
      for (const p of Object.values(state.userProgress)) {
        completed += p.completedTopics.length;
        inProgress += p.inProgressTopics.length;
        totalHours += p.totalLearningHours;
      }
      return { completed, inProgress, totalHours, skills };
    },
    updateUserProfile: (profile: Partial<UserProfile>) => {
      dispatch({ type: 'UPDATE_USER_PROFILE', payload: profile });
    },
  };

  return <AppContext.Provider value={{ state, dispatch, actions }}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

// Helper for callers that need the typed skill IDs
export const SKILL_IDS = skillIds;
