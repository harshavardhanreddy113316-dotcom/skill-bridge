export type SkillCategory = 
  | 'ai-ml'
  | 'python'
  | 'web-dev'
  | 'cybersecurity'
  | 'data-science'
  | 'ui-ux'
  | 'mobile-dev'
  | 'linux-os'
  | 'cloud-devops'
  | 'electronics-iot'
  | 'game-dev'
  | 'blockchain-web3';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type LearningGoal = 
  | 'career-switch'
  | 'skill-upgrade'
  | 'personal-project'
  | 'academic'
  | 'freelancing'
  | 'exploration';

export type ExperienceLevel = 'none' | 'beginner' | 'intermediate' | 'advanced';

export type TimeCommitment = '30min' | '1hour' | '2hours' | '3hours' | '4hours+';

export type LearningPreference = 'practical' | 'theory' | 'balanced';

export type TopicStatus = 'locked' | 'available' | 'in-progress' | 'completed';

export type NodeStatus = TopicStatus;

export type ResourceType = 
  | 'documentation'
  | 'course'
  | 'video'
  | 'interactive'
  | 'tutorial'
  | 'practice'
  | 'article'
  | 'reference'
  | 'book';

export interface SkillCategoryInfo {
  id: SkillCategory;
  name: string;
  description: string;
  shortDescription: string;
  icon: string;
  difficulty: DifficultyLevel;
  estimatedDuration: string;
  prerequisites: string[];
  skillsCovered: string[];
  learningOutcomes: string[];
  beginnerStartingPoint: string;
  color: string;
  gradient: string;
}

export interface RoadmapNode {
  id: string;
  title: string;
  description: string;
  stage: string;
  order: number;
  difficulty: DifficultyLevel;
  estimatedHours: number;
  prerequisites: string[];
  topics: Topic[];
  status: NodeStatus;
  position: { x: number; y: number };
}

export interface Topic {
  id: string;
  title: string;
  description: string;
  whyItMatters: string;
  concepts: string[];
  learningOutcomes: string[];
  estimatedHours: number;
  difficulty: DifficultyLevel;
  resources: LearningResource[];
  books: BookRecommendation[];
  practiceExercises: PracticeExercise[];
  projectIdeas: ProjectIdea[];
  status: TopicStatus;
  completedAt?: string;
  prerequisites?: string[];
}

export interface LearningResource {
  id: string;
  name: string;
  description: string;
  type: ResourceType;
  url: string;
  isFree: boolean;
  isFreemium: boolean;
  duration?: string;
  platform: string;
}

export interface BookRecommendation {
  id: string;
  title: string;
  author: string;
  description: string;
  difficulty: DifficultyLevel;
  whyUseful: string;
  conceptsCovered: string[];
  priceType: 'free' | 'paid' | 'library';
  price?: string;
  purchaseUrl?: string;
  freeAccessUrl?: string;
  coverColor: string;
}

export interface PracticeExercise {
  id: string;
  title: string;
  description: string;
  type: 'quiz' | 'coding' | 'design' | 'research' | 'hands-on';
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  resources?: string[];
}

export interface ProjectIdea {
  id: string;
  title: string;
  description: string;
  difficulty: DifficultyLevel;
  skillsRequired: string[];
  toolsRequired: string[];
  expectedOutcome: string;
  steps: string[];
  extensions: string[];
  estimatedHours: number;
}

export interface UserProfile {
  interests: SkillCategory[];
  experienceLevel: ExperienceLevel;
  learningGoals: LearningGoal[];
  timeCommitment: TimeCommitment;
  learningPreference: LearningPreference;
  completedOnboarding: boolean;
  createdAt: string;
  updatedAt: string;
  streakDays?: number;
  lastActiveDate?: string;
}

export interface UserProgress {
  userId: string;
  skillId: SkillCategory;
  roadmapNodes: Record<string, NodeStatus>;
  topics: Record<string, TopicStatus>;
  topicUpdatedAt: Record<string, string>;
  completedTopics: string[];
  inProgressTopics: string[];
  bookmarkedResources: string[];
  bookmarkedBooks: string[];
  startedProjects: Record<string, ProjectStatus>;
  totalLearningHours: number;
  streakDays: number;
  lastActiveDate: string;
  startedAt: string;
  updatedAt: string;
}

export type ProjectStatus = 'not-started' | 'planning' | 'in-progress' | 'completed' | 'on-hold';

export interface SavedResource {
  id: string;
  resourceId: string;
  skillId: SkillCategory;
  topicId: string;
  savedAt: string;
  notes?: string;
}

export interface SavedBook {
  id: string;
  bookId: string;
  skillId: SkillCategory;
  topicId: string;
  savedAt: string;
  notes?: string;
}

export interface LearningPath {
  skillId: SkillCategory;
  nodes: RoadmapNode[];
  generatedAt: string;
  userProfile: UserProfile;
}