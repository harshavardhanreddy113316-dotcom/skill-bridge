import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Target, CheckCircle, Clock, Zap, Book, Trophy, TrendingUp, ArrowRight, Plus, ExternalLink, Star, BarChart3, Brain, Cloud, Code, Cpu, Gamepad2, Globe, Link2, Palette, Shield, Smartphone, Terminal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSkillCategory } from '../data/skillCategories';import { getRoadmap } from '../data/roadmaps';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Progress, CircularProgress } from '../components/ui/Progress';
import { cn, formatRelativeTime, getCurrentStreak } from '../utils/helpers';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  BarChart3, Brain, Cloud, Code, Cpu, Gamepad2, Globe, Link2, Palette, Shield, Smartphone, Terminal,
};

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = CATEGORY_ICONS[name] ?? Code;
  return <Icon className={className} />;
}

export function DashboardPage() {
  const { state } = useApp();

  const overallProgress = useMemo(() => {
    let completed = 0;
    let inProgress = 0;
    let totalHours = 0;
    let skillsWithProgress = 0;

    (Object.entries(state.userProgress) as [string, import('../types').UserProgress][]).forEach(([, progress]) => {
      if (progress.completedTopics.length > 0 || progress.inProgressTopics.length > 0) {
        skillsWithProgress++;
      }
      completed += progress.completedTopics.length;
      inProgress += progress.inProgressTopics.length;
      totalHours += progress.totalLearningHours;
    });

    return { completed, inProgress, totalHours, skillsWithProgress };
  }, [state.userProgress]);

  const activeSkills = useMemo(() => {
    return (Object.entries(state.userProgress) as [string, import('../types').UserProgress][])
      .filter(([, progress]) => progress.completedTopics.length > 0 || progress.inProgressTopics.length > 0)
      .map(([skillId, progress]) => {
        const category = getSkillCategory(skillId);
        const roadmap = getRoadmap(skillId);
        const totalTopics = roadmap.reduce((sum, n) => sum + n.topics.length, 0);
        const completedTopics = progress.completedTopics.length;
        const percentage = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
        return { skillId, category, progress, percentage, totalTopics, completedTopics };
      })
      .sort((a, b) => b.progress.updatedAt.localeCompare(a.progress.updatedAt));
  }, [state.userProgress]);

  const recentActivity = useMemo(() => {
    const activities: Array<{ type: string; title: string; skillName: string; skillId: string; topicId: string; date: string }> = [];
    (Object.entries(state.userProgress) as [string, import('../types').UserProgress][]).forEach(([skillId, progress]) => {
      const roadmapTopics = getRoadmap(skillId).flatMap(node => node.topics);
      const skillName = getSkillCategory(skillId)?.name ?? skillId;
      progress.completedTopics.forEach(topicId => {
        const title = roadmapTopics.find(topic => topic.id === topicId)?.title ?? 'Topic completed';
        activities.push({ type: 'completed', title, skillName, skillId, topicId, date: progress.topicUpdatedAt[topicId] ?? progress.updatedAt });
      });
      progress.inProgressTopics.forEach(topicId => {
        const title = roadmapTopics.find(topic => topic.id === topicId)?.title ?? 'Topic started';
        activities.push({ type: 'started', title, skillName, skillId, topicId, date: progress.topicUpdatedAt[topicId] ?? progress.updatedAt });
      });
    });
    return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
  }, [state.userProgress]);

  const recommendedNext = useMemo(() => {
    if (!state.userProfile) return [];
    const recommendations: Array<{ skillId: string; category: any; reason: string }> = [];
    state.userProfile.interests.forEach(interest => {
      const progress = state.userProgress[interest];
      if (!progress || (progress.completedTopics.length === 0 && progress.inProgressTopics.length === 0)) {
        const category = getSkillCategory(interest);
        if (category) {
          recommendations.push({ skillId: interest, category, reason: `Matches your interest in ${category.name}` });
        }
      }
    });
    return recommendations.slice(0, 3);
  }, [state.userProfile, state.userProgress]);

  if (!state.userProfile) {
    return (
      <div className="min-h-screen bg-obsidian-500 pt-20">
        <div className="section-container py-12">
          <Card variant="gradient" padding="xl" className="text-center max-w-2xl mx-auto">
            <BookOpen className="w-16 h-16 text-electric-purple mx-auto mb-6" />
            <h1 className="font-display text-4xl font-bold text-white mb-4">Welcome to SkillBridge</h1>
            <p className="text-charcoal-300 text-lg mb-8">
              Start by telling us about your interests and goals, then choose from structured, prerequisite-based learning tracks.
            </p>
            <Link to="/roadmaps">
              <Button size="lg" leftIcon={<Plus className="w-5 h-5" />} rightIcon={<ArrowRight className="w-5 h-5" />}>
                Build My Roadmap
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20 pb-12">
      <div className="section-container">
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-white mb-2">Welcome back!</h1>
          <p className="text-charcoal-300">Here's your learning progress overview.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<CheckCircle className="w-6 h-6 text-emerald-400" />}
            value={overallProgress.completed}
            label="Topics Completed"
            color="emerald"
          />
          <StatCard
            icon={<BookOpen className="w-6 h-6 text-electric-purple" />}
            value={overallProgress.inProgress}
            label="In Progress"
            color="purple"
          />
          <StatCard
            icon={<Clock className="w-6 h-6 text-amber-400" />}
            value={`${overallProgress.totalHours}h`}
            label="Learning Hours"
            color="amber"
          />
          <StatCard
            icon={<Trophy className="w-6 h-6 text-amber-400" />}
            value={getCurrentStreak(state.userProfile.streakDays, state.userProfile.lastActiveDate)}
            label="Day Streak"
            color="amber"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {activeSkills.length > 0 ? (
              <Card variant="glass" padding="lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-electric-purple" />
                    Active Learning Paths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {activeSkills.map(({ skillId, category, progress, percentage, totalTopics, completedTopics }) => (
                      <div key={skillId} className="group">
                        <Link to={`/roadmaps/${skillId}`} className="block">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: category.gradient }}>
                                <CategoryIcon name={category.icon} className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-white">{category.name}</h3>
                                <p className="text-sm text-charcoal-300">{completedTopics}/{totalTopics} topics • {formatRelativeTime(progress.updatedAt)}</p>
                              </div>
                            </div>
                            <CircularProgress value={percentage} size={50} strokeWidth={4} variant="purple" showValue />
                          </div>
                          <Progress value={percentage} variant="purple" size="sm" className="opacity-50 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      </div>
                    ))}
                  </div>
                </CardContent>
            </Card>
            ) : (
              <Card variant="glass" padding="xl" className="text-center">
                <BookOpen className="w-16 h-16 text-charcoal-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-white mb-2">No active learning paths</h2>
                <p className="text-charcoal-300 mb-6">Start your first roadmap to see progress here.</p>
                <Link to="/explore">
                  <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />}>
                    Explore Skills
                  </Button>
                </Link>
              </Card>
            )}

            {recommendedNext.length > 0 && (
              <Card variant="glass" padding="lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-400" />
                    Recommended for You
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {recommendedNext.map(({ skillId, category, reason }) => (
                      <Link key={skillId} to={`/explore/${skillId}`} className="block">
                        <Card variant="glass" padding="lg" hover className="h-full">
                          <div className="w-12 h-12 rounded-xl mb-3" style={{ background: category.gradient }}>
                            <CategoryIcon name={category.icon} className="w-7 h-7 text-white" />
                          </div>
                          <h3 className="font-semibold text-white mb-1">{category.name}</h3>
                          <p className="text-sm text-charcoal-300 mb-3">{reason}</p>
                          <div className="flex items-center gap-2 text-xs">
                            <DifficultyBadge difficulty={category.difficulty} showIcon={false} />
                            <Badge variant="outline" size="sm">{category.estimatedDuration}</Badge>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {recentActivity.length > 0 && (
              <Card variant="glass" padding="lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-sky-400" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentActivity.map((activity) => (
                      <div key={`${activity.type}-${activity.skillId}-${activity.topicId}`} className="flex items-center gap-3 p-3 bg-charcoal-500/30 rounded-xl">
                        <div className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center',
                          activity.type === 'completed' && 'bg-emerald-500/20',
                          activity.type === 'started' && 'bg-electric-purple/20',
                        )}>
                          {activity.type === 'completed' ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <BookOpen className="w-4 h-4 text-electric-purple" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate">{activity.title}</p>
                          <p className="text-xs text-charcoal-300">{activity.skillName} • {formatRelativeTime(activity.date)}</p>
                        </div>
                        <Badge variant="outline" size="sm">
                          {activity.type === 'completed' ? 'Completed' : 'Started'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card variant="gradient" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-electric-purple" />
                  Current Focus
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeSkills.length > 0 ? (
                  <>
                    {activeSkills.slice(0, 1).map(({ skillId, category, percentage }) => (
                      <div key={skillId} className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: category.gradient }}>
                              <CategoryIcon name={category.icon} className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-white">{category.name}</h3>
                              <p className="text-sm text-charcoal-300">Current focus</p>
                            </div>
                          </div>
                          <CircularProgress value={percentage} size={50} strokeWidth={4} variant="purple" showValue />
                        </div>
                        <Progress value={percentage} variant="purple" showLabel label={`${percentage}% complete`} />
                        <Link to={`/roadmaps/${skillId}`} className="block text-center mt-4 text-electric-purple hover:text-electric-violet font-medium">
                          Continue Learning →
                        </Link>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-charcoal-300 mb-4">No active learning path</p>
                    <Link to="/explore">
                      <Button variant="primary" fullWidth leftIcon={<Plus className="w-4 h-4" />}>
                        Start Learning
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card variant="glass" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/explore">
                  <Button variant="outline" fullWidth leftIcon={<Plus className="w-4 h-4" />}>
                    Explore New Skills
                  </Button>
                </Link>
                <Link to="/roadmaps">
                  <Button variant="outline" fullWidth leftIcon={<BookOpen className="w-4 h-4" />}>
                    View All Roadmaps
                  </Button>
                </Link>
                <Link to="/projects">
                  <Button variant="outline" fullWidth leftIcon={<Zap className="w-4 h-4" />}>
                    Browse Projects
                  </Button>
                </Link>
                <Link to="/saved">
                  <Button variant="outline" fullWidth leftIcon={<Star className="w-4 h-4" />}>
                    Saved Resources
                  </Button>
                </Link>
                <Link to="/settings">
                  <Button variant="ghost" fullWidth leftIcon={<ExternalLink className="w-4 h-4" />}>
                    Settings
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card variant="glass" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'First Steps', earned: overallProgress.completed >= 1, icon: <Target className="w-5 h-5" /> },
                    { label: 'Getting Started', earned: overallProgress.completed >= 5, icon: <BookOpen className="w-5 h-5" /> },
                    { label: 'Dedicated', earned: overallProgress.completed >= 10, icon: <Zap className="w-5 h-5" /> },
                    { label: 'Scholar', earned: overallProgress.completed >= 25, icon: <Book className="w-5 h-5" /> },
                    { label: 'Expert', earned: overallProgress.completed >= 50, icon: <Trophy className="w-5 h-5" /> },
                    { label: 'Master', earned: overallProgress.completed >= 100, icon: <Star className="w-5 h-5" /> },
                  ].map((achievement, i) => (
                    <div key={i} className={cn(
                      'p-3 rounded-xl text-center transition-colors',
                      achievement.earned ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-charcoal-500/30 border border-white/10'
                    )}>
                      <div className={cn('mx-auto mb-2', achievement.earned ? 'text-emerald-400' : 'text-charcoal-300')}>
                        {achievement.icon}
                      </div>
                      <p className={cn('text-xs font-medium', achievement.earned ? 'text-white' : 'text-charcoal-200')}>
                        {achievement.label}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, value, label, color }: { icon: React.ReactNode; value: string | number; label: string; color: string }) {
  const colors = {
    emerald: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400',
    purple: 'bg-electric-purple/20 border-electric-purple/30 text-purple-200',
    amber: 'bg-amber-500/20 border-amber-500/30 text-amber-400',
  };

  return (
    <Card variant="glass" padding="lg" className="text-center">
      <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3', colors[color as keyof typeof colors])}>
        {icon}
      </div>
      <div className="text-3xl font-display font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-charcoal-300">{label}</div>
    </Card>
  );
}
