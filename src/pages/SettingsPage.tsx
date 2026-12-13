import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Checkbox } from '../components/ui/Input';
import { cn } from '../utils/helpers';
import type { LearningGoal } from '../types';

const GOAL_OPTIONS: { value: LearningGoal; label: string }[] = [
  { value: 'career-switch', label: 'Career switch' },
  { value: 'skill-upgrade', label: 'Skill upgrade' },
  { value: 'personal-project', label: 'Personal project' },
  { value: 'academic', label: 'Academic' },
  { value: 'freelancing', label: 'Freelancing' },
  { value: 'exploration', label: 'Exploration' },
];

const normalizeGoals = (goals: LearningGoal[] | undefined): LearningGoal[] =>
  (goals ?? []).filter((goal): goal is LearningGoal =>
    GOAL_OPTIONS.some((option) => option.value === goal)
  );

export function SettingsPage() {
  const { state, actions } = useApp();
  const [activeSection, setActiveSection] = useState<'profile' | 'preferences' | 'data' | 'appearance'>('profile');
  const [savedMessage, setSavedMessage] = useState(false);
  const [goalError, setGoalError] = useState('');
  const [formData, setFormData] = useState({
    goals: normalizeGoals(state.userProfile?.learningGoals),
    experienceLevel: state.userProfile?.experienceLevel || 'beginner',
    timeCommitment: state.userProfile?.timeCommitment || '1hour',
    learningPreference: state.userProfile?.learningPreference || 'balanced',
  });

  // The profile arrives asynchronously from localStorage after the first
  // render, so hydrate the editable form when it becomes available.
  useEffect(() => {
    const profile = state.userProfile;
    if (!profile) return;
    // eslint-disable-next-line react/set-state-in-effect -- profile is hydrated from localStorage after mount
    setFormData({
      goals: normalizeGoals(profile.learningGoals),
      experienceLevel: profile.experienceLevel,
      timeCommitment: profile.timeCommitment,
      learningPreference: profile.learningPreference,
    });
  }, [state.userProfile]);

  const sections = [
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'preferences', label: 'Learning Preferences', icon: '⚙️' },
    { id: 'appearance', label: 'Appearance', icon: '🎨' },
    { id: 'data', label: 'Data & Privacy', icon: '🔒' },
  ] as const;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.goals.length === 0) {
      setGoalError('Select at least one learning goal.');
      return;
    }
    setGoalError('');
    if (state.userProfile) {
      actions.updateUserProfile({
        learningGoals: formData.goals,
        experienceLevel: formData.experienceLevel,
        timeCommitment: formData.timeCommitment,
        learningPreference: formData.learningPreference,
      });
      setSavedMessage(true);
      window.setTimeout(() => setSavedMessage(false), 2500);
    }
  };

  if (!state.userProfile) {
    return (
      <div className="min-h-screen bg-obsidian-500 pt-20">
        <div className="section-container py-12">
          <Card variant="gradient" padding="xl" className="text-center max-w-2xl mx-auto">
            <h1 className="font-display text-3xl font-bold text-white mb-4">Settings</h1>
            <p className="text-charcoal-300 mb-6">Complete onboarding first to access settings.</p>
            <Button variant="primary" onClick={() => window.location.href = '/onboarding'}>
              Get Started
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20 pb-12">
      <div className="section-container">
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-white mb-2">Settings</h1>
          <p className="text-charcoal-300">Manage your profile, learning preferences, and data.</p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <Card variant="glass" padding="lg" className="lg:col-span-1 sticky top-24">
            <nav className="space-y-1" aria-label="Settings sections">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id as typeof activeSection)}
                  className={cn(
                    'w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3',
                    activeSection === section.id
                      ? 'bg-electric-purple/20 text-purple-200 border border-electric-purple/30'
                      : 'text-charcoal-300 hover:text-white hover:bg-charcoal-500/50'
                  )}
                >
                  <span className="text-lg">{section.icon}</span>
                  <span className="font-medium">{section.label}</span>
                </button>
              ))}
            </nav>

            <div className="mt-8 pt-8 border-t border-white/10">
              <h2 className="font-medium text-white mb-3">Account</h2>
              <p className="text-sm text-charcoal-300 mb-4">
                You're using SkillBridge as a guest. All data is stored locally in your browser.
              </p>
              <Button variant="outline" fullWidth onClick={() => {
                if (confirm('Reset onboarding? Your saved progress will remain, but you will be asked to set up your profile again.')) {
                  const raw = localStorage.getItem('skillbridge-state');
                  try {
                    const parsed = raw ? JSON.parse(raw) : {};
                    parsed.userProfile = null;
                    localStorage.setItem('skillbridge-state', JSON.stringify(parsed));
                  } catch {}
                  window.location.href = '/onboarding';
                }
              }}>
                Reset Onboarding
              </Button>
            </div>
          </Card>

          <div className="lg:col-span-3 space-y-6">
            {activeSection === 'profile' && (
              <Card variant="glass" padding="lg">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <CardHeader>
                    <CardTitle>Profile Information</CardTitle>
                    <CardDescription>Update your learning profile and goals</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div role="group" aria-labelledby="learning-goals-label" aria-describedby={goalError ? 'learning-goals-error' : undefined}>
                      <p id="learning-goals-label" className="block text-sm font-medium text-charcoal-100 mb-2">Learning Goals</p>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {GOAL_OPTIONS.map((goal) => (
                          <div
                            key={goal.value}
                            className={cn(
                              'rounded-xl border px-4 py-3 transition-colors',
                              formData.goals.includes(goal.value)
                                ? 'border-electric-purple/50 bg-electric-purple/10'
                                : 'border-white/10 bg-charcoal-500/20 hover:border-white/20'
                            )}
                          >
                            <Checkbox
                              label={goal.label}
                              checked={formData.goals.includes(goal.value)}
                              onChange={() => {
                                setGoalError('');
                                setFormData((prev) => ({
                                  ...prev,
                                  goals: prev.goals.includes(goal.value)
                                    ? prev.goals.filter((value) => value !== goal.value)
                                    : [...prev.goals, goal.value],
                                }));
                              }}
                            />
                          </div>
                        ))}
                      </div>
                      {goalError && <p id="learning-goals-error" role="alert" className="mt-2 text-sm text-red-400">{goalError}</p>}
                    </div>
                    <div className="grid sm:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="experience-level" className="block text-sm font-medium text-charcoal-100 mb-2">Experience Level</label>
                        <select
                          id="experience-level"
                          value={formData.experienceLevel}
                        onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value as import('../types').ExperienceLevel })}
                        className="input-field appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 20 20%27%3E%3Cpath stroke=%27%236b7280%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%271.5%27 d=%27M6 8l4 4 4-4%27/%3E%3C/svg%3E')] bg-right-3 bg-no-repeat pr-10"
                      >
                        <option value="none">No Experience</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="time-commitment" className="block text-sm font-medium text-charcoal-100 mb-2">Time Commitment</label>
                        <select
                          id="time-commitment"
                          value={formData.timeCommitment}
                        onChange={(e) => setFormData({ ...formData, timeCommitment: e.target.value as import('../types').TimeCommitment })}
                        className="input-field appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 20 20%27%3E%3Cpath stroke=%27%236b7280%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%271.5%27 d=%27M6 8l4 4 4-4%27/%3E%3C/svg%3E')] bg-right-3 bg-no-repeat pr-10"
                      >
                        <option value="30min">30 minutes/day</option>
                        <option value="1hour">1 hour/day</option>
                        <option value="2hours">2 hours/day</option>
                        <option value="3hours">3 hours/day</option>
                          <option value="4hours+">4+ hours/day</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-charcoal-100 mb-2">Learning Preference</label>
                      <div className="flex flex-wrap gap-4">
                        {['practical', 'theory', 'balanced'].map(pref => (
                          <label key={pref} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="radio"
                              name="learningPreference"
                              value={pref}
                              checked={formData.learningPreference === pref}
                              onChange={(e) => setFormData({ ...formData, learningPreference: e.target.value as import('../types').LearningPreference })}
                              className="h-4 w-4 rounded-full border-white/20 text-electric-purple focus:ring-2 focus:ring-electric-purple/50"
                            />
                            <span className="capitalize text-white">{pref}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button type="submit">Save Changes</Button>
                      {savedMessage && <span className="text-sm text-emerald-400">Changes saved</span>}
                    </div>
                  </CardContent>
                </form>
              </Card>
            )}

            {activeSection === 'preferences' && (
              <Card variant="glass" padding="lg">
                <CardHeader>
                  <CardTitle>Learning Preferences</CardTitle>
                  <CardDescription>Your preferences are saved in your profile (see Profile section).</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-charcoal-500/30 rounded-xl">
                    <p className="text-white font-medium mb-1">Current preferences</p>
                    <p className="text-sm text-charcoal-300">Experience: {state.userProfile.experienceLevel}</p>
                    <p className="text-sm text-charcoal-300">Time commitment: {state.userProfile.timeCommitment}</p>
                    <p className="text-sm text-charcoal-300">Learning style: {state.userProfile.learningPreference}</p>
                  </div>
                  <p className="text-sm text-charcoal-400">To change these, use the Profile section. Notification features are not included in this prototype.</p>
                </CardContent>
              </Card>
            )}

            {activeSection === 'appearance' && (
              <Card variant="glass" padding="lg">
                <CardHeader>
                  <CardTitle>Appearance</CardTitle>
                  <CardDescription>SkillBridge currently uses a single, carefully tuned dark theme.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between gap-4 p-4 rounded-xl border-2 border-electric-purple/50 bg-electric-purple/10">
                    <div>
                      <p className="font-medium text-white">Dark theme</p>
                      <p className="text-sm text-charcoal-300">Charcoal background with violet accents.</p>
                    </div>
                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-electric-purple/20 text-purple-200">Active</span>
                  </div>
                  <p className="text-sm text-charcoal-400">A light theme is planned but is not included in this prototype yet.</p>
                </CardContent>
              </Card>
            )}

            {activeSection === 'data' && (
              <div className="space-y-6">
                <Card variant="glass" padding="lg">
                  <CardHeader>
                    <CardTitle>Data Storage</CardTitle>
                    <CardDescription>All your data is stored locally in your browser</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="p-4 bg-charcoal-500/30 rounded-xl">
                        <h3 className="font-medium text-white mb-2">What's Stored</h3>
                        <ul className="space-y-1 text-sm text-charcoal-300">
                          <li>• Learning progress & completion status</li>
                          <li>• Saved resources & bookmarks</li>
                          <li>• User profile & preferences</li>
                          <li>• Onboarding responses</li>
                        </ul>
                      </div>
                      <div className="p-4 bg-charcoal-500/30 rounded-xl">
                        <h3 className="font-medium text-white mb-2">Storage Location</h3>
                        <p className="text-sm text-charcoal-300">localStorage (browser)</p>
                        <p className="text-xs text-charcoal-400 mt-1">Data never leaves your device</p>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-white/10">
                      <Button variant="destructive" onClick={() => {
                        if (confirm('This will delete all your progress, saved resources, and settings. Are you sure?')) {
                          localStorage.removeItem('skillbridge-state');
                          localStorage.removeItem('theme');
                          window.location.reload();
                        }
                      }}>
                        Clear All Data
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card variant="glass" padding="lg">
                  <CardHeader>
                    <CardTitle>Export Data</CardTitle>
                    <CardDescription>Download your learning data as JSON</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="secondary" onClick={() => {
                      const data = {
                        userProfile: state.userProfile,
                        userProgress: state.userProgress,
                        savedResources: state.savedResources,
                        savedBooks: state.savedBooks,
                        exportedAt: new Date().toISOString(),
                      };
                      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `skillbridge-export-${new Date().toISOString().split('T')[0]}.json`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}>
                      Export Data
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
