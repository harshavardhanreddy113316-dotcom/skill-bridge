import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, RotateCcw, Play, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { skillCategories, getSkillCategory } from '../data/skillCategories';
import { getRoadmap } from '../data/roadmaps';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Progress, CircularProgress } from '../components/ui/Progress';
import { formatRelativeTime, getCurrentStreak } from '../utils/helpers';

const CATEGORY_EMOJI: Record<string, string> = {
  'ai-ml': '🧠',
  'python': '🐍',
  'web-dev': '🌐',
  'cybersecurity': '🛡️',
  'data-science': '📊',
  'ui-ux': '🎨',
  'mobile-dev': '📱',
  'linux-os': '💻',
  'cloud-devops': '☁️',
  'electronics-iot': '🔧',
  'game-dev': '🎮',
  'blockchain-web3': '⛓️',
};

export function MyRoadmapsPage() {
  const { state, actions } = useApp();

  const myRoadmaps = useMemo(() => {
    return (Object.entries(state.userProgress) as [string, import('../types').UserProgress][])
      .filter(([, progress]) => progress.completedTopics.length > 0 || progress.inProgressTopics.length > 0)
      .map(([skillId, progress]) => {
        const category = getSkillCategory(skillId);
        const roadmap = getRoadmap(skillId);
        const totalTopics = roadmap.reduce((sum, n) => sum + n.topics.length, 0);
        const completedTopics = progress.completedTopics.length;
        const inProgressTopics = progress.inProgressTopics.length;
        const percentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
        const totalHours = roadmap.reduce((sum, n) => sum + n.estimatedHours, 0);
        const completedHours = roadmap.reduce((sum, n) => 
          sum + n.topics.filter(t => progress.completedTopics.includes(t.id)).reduce((s, t) => s + t.estimatedHours, 0), 0
        );
        return { skillId, category, progress, percentage, totalTopics, completedTopics, inProgressTopics, totalHours, completedHours };
      })
      .sort((a, b) => b.progress.updatedAt.localeCompare(a.progress.updatedAt));
  }, [state.userProgress]);

  const availableSkills = useMemo(() => {
    return skillCategories.filter(cat => !state.userProgress[cat.id] || (state.userProgress[cat.id].completedTopics.length === 0 && state.userProgress[cat.id].inProgressTopics.length === 0));
  }, [state.userProgress]);

  const handleReset = (skillId: string) => {
    if (confirm('Reset completed topics and learning hours for this roadmap? This cannot be undone. Your saved resources and books will be kept.')) {
      actions.resetSkillProgress(skillId as import('../types').SkillCategory);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20 pb-12">
      <div className="section-container">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-4xl font-bold text-white mb-2">My Roadmaps</h1>
            <p className="text-charcoal-300">Track your learning progress across all skills.</p>
          </div>
          <Link to="/explore">
            <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
              Add New Roadmap
            </Button>
          </Link>
        </div>

        {myRoadmaps.length === 0 && availableSkills.length === skillCategories.length ? (
          <Card variant="gradient" padding="xl" className="text-center max-w-2xl mx-auto">
            <BookOpen className="w-16 h-16 text-electric-purple mx-auto mb-6" />
            <h2 className="font-display text-3xl font-bold text-white mb-4">No roadmaps yet</h2>
            <p className="text-charcoal-300 text-lg mb-8">
              Start your learning journey by exploring skills and creating your first roadmap.
            </p>
            <Link to="/explore">
              <Button size="lg" leftIcon={<BookOpen className="w-5 h-5" />} rightIcon={<ArrowRight className="w-5 h-5" />}>
                Explore Skills
              </Button>
            </Link>
          </Card>
        ) : (
          <>
            {myRoadmaps.length > 0 && (
              <section className="mb-12">
                <h2 className="text-2xl font-bold text-white mb-6">In Progress</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myRoadmaps.map(({ skillId, category, progress, percentage, totalTopics, completedTopics, inProgressTopics, totalHours, completedHours }) => (
                    <Card key={skillId} variant="glass" hover padding="lg" className="h-full flex flex-col">
                      <Link to={`/roadmaps/${skillId}`} className="block">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: category.gradient }}>
                              <span className="text-xl">{CATEGORY_EMOJI[category.id] ?? '📚'}</span>
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-white">{category.name}</h3>
                              <p className="text-sm text-charcoal-300">Last active {formatRelativeTime(progress.updatedAt)}</p>
                            </div>
                          </div>
                          <CircularProgress value={percentage} size={50} strokeWidth={4} variant="purple" showValue />
                        </div>

                        <Progress value={percentage} variant="purple" showLabel label={`${completedTopics}/${totalTopics} topics (${inProgressTopics} in progress)`} className="mb-4" />

                        <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center mb-4">
                          <div className="p-2 sm:p-3 bg-charcoal-500/30 rounded-xl">
                            <div className="text-lg sm:text-xl font-display font-bold text-white">{completedHours}h</div>
                            <div className="text-[11px] sm:text-xs text-charcoal-300">Completed</div>
                          </div>
                          <div className="p-2 sm:p-3 bg-charcoal-500/30 rounded-xl">
                            <div className="text-lg sm:text-xl font-display font-bold text-white">{totalHours}h</div>
                            <div className="text-[11px] sm:text-xs text-charcoal-300">Total</div>
                          </div>
                          <div className="p-2 sm:p-3 bg-charcoal-500/30 rounded-xl">
                            <div className="text-lg sm:text-xl font-display font-bold text-white">{getCurrentStreak(state.userProfile?.streakDays, state.userProfile?.lastActiveDate)}</div>
                            <div className="text-[11px] sm:text-xs text-charcoal-300">Streak</div>
                          </div>
                        </div>
                      </Link>

                      <div className="flex items-center gap-2 mt-auto pt-1">
                        <Link to={`/roadmaps/${skillId}`} className="flex-1">
                          <Button variant="primary" size="sm" fullWidth leftIcon={<Play className="w-4 h-4" />}>
                            Continue
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleReset(skillId)}
                          aria-label={`Reset ${category.name} roadmap progress`}
                        >
                          <RotateCcw className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {availableSkills.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-white">Start a New Roadmap</h2>
                  <Link to="/explore">
                    <Button variant="ghost" size="sm">View All</Button>
                  </Link>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {availableSkills.slice(0, 8).map((category) => (
                    <Link key={category.id} to={`/explore/${category.id}`}>
                      <Card variant="glass" hover padding="lg" className="h-full group">
                        <div className="w-14 h-14 rounded-xl mb-4 bg-gradient-to-br group-hover:scale-105 transition-transform duration-300" style={{ background: category.gradient }}>
                          <span className="text-2xl">{CATEGORY_EMOJI[category.id] ?? '📚'}</span>
                        </div>
                        <h3 className="font-semibold text-white mb-2 group-hover:text-electric-purple transition-colors">{category.name}</h3>
                        <p className="text-charcoal-300 text-sm mb-4 line-clamp-2">{category.shortDescription}</p>
                        <div className="flex items-center gap-2 flex-wrap mb-4">
                          <DifficultyBadge difficulty={category.difficulty} showIcon={false} />
                          <Badge variant="outline" size="sm">{category.estimatedDuration}</Badge>
                        </div>
                        <div className="text-sm text-electric-purple font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                          Start Roadmap
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}