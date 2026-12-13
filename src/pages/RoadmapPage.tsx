import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, ChevronDown, BookOpen, CheckCircle, Lock, Play, X, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { getRoadmap } from '../data/roadmaps';
import { getSkillCategory } from '../data/skillCategories';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge, StatusBadge, DifficultyBadge } from '../components/ui/Badge';
import { Progress } from '../components/ui/Progress';
import { cn, formatDuration, getCurrentStreak } from '../utils/helpers';

const DETAILED_CATEGORIES = new Set(['python','web-dev','ai-ml']);

export function RoadmapPage() {
  const { skillId: rawSkillId } = useParams<{ skillId: string }>();
  const skillId = rawSkillId as import('../types').SkillCategory | undefined;
  const navigate = useNavigate();
  const category = skillId ? getSkillCategory(skillId) : undefined;
  const baseRoadmap = skillId ? getRoadmap(skillId) : [];
  const { state, actions } = useApp();
  const progress = skillId ? state.userProgress[skillId] : undefined;
  const roadmap = (state.currentSkill === skillId && state.currentRoadmap.length > 0) ? state.currentRoadmap : baseRoadmap;

  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [expandedNode, setExpandedNode] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'visual' | 'list'>('visual');
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    // Wait for localStorage hydration so the roadmap is computed from the
    // learner's real progress rather than the empty initial state.
    if (skillId && category && !state.isLoading) {
      actions.selectSkill(skillId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillId, state.isLoading]);

  const getNodeStatus = (nodeId: string) => {
    const node = roadmap.find(n => n.id === nodeId);
    if (node) return node.status;
    return progress?.roadmapNodes[nodeId] ?? ('locked' as const);
  };

  const getTopicStatus = (topicId: string) => {
    if (progress?.topics[topicId]) return progress.topics[topicId];
    for (const node of roadmap) {
      const topic = node.topics.find(t => t.id === topicId);
      if (topic) return topic.status;
    }
    return 'locked' as const;
  };

  const isNodeAvailable = (nodeId: string) => {
    return getNodeStatus(nodeId) !== 'locked';
  };

  const handleNodeClick = (nodeId: string, _nodeIndex: number) => {
    if (!isNodeAvailable(nodeId)) return;
    setSelectedNode(nodeId);
    setExpandedNode(expandedNode === nodeId ? null : nodeId);
  };

  const handleTopicClick = (topic: any, _nodeId: string) => {
    if (!skillId) return;
    const topicStatus = getTopicStatus(topic.id);
    if (topicStatus === 'locked') return;
    actions.selectTopic(topic);
    if (topicStatus === 'available') {
      actions.updateTopicStatus(skillId, topic.id, 'in-progress');
    }
    navigate(`/learn/${skillId}/${topic.id}`);
  };

  const completedCount = roadmap.reduce((sum, node) => sum + node.topics.filter(t => getTopicStatus(t.id) === 'completed').length, 0);
  const totalTopics = roadmap.reduce((sum, node) => sum + node.topics.length, 0);
  const overallProgress = totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

  // Build the visual graph from the real roadmap data: one row per dependency
  // level and an edge for every declared prerequisite. No invented links.
  const layout = useMemo(() => {
    const CARD_W = 256;
    const CARD_H = 236;
    const GAP_X = 56;
    const ROW_GAP = 72;
    const PAD_X = 48;
    const PAD_Y = 36;

    const byId = new Map(roadmap.map(node => [node.id, node]));
    const levelCache = new Map<string, number>();
    const levelOf = (id: string, visiting: Set<string>): number => {
      const cached = levelCache.get(id);
      if (cached !== undefined) return cached;
      const node = byId.get(id);
      if (!node || visiting.has(id)) return 0;
      visiting.add(id);
      const parents = node.prerequisites.filter(p => byId.has(p));
      const level = parents.length
        ? Math.max(...parents.map(p => levelOf(p, visiting) + 1))
        : 0;
      visiting.delete(id);
      levelCache.set(id, level);
      return level;
    };

    const rows: string[][] = [];
    roadmap.forEach(node => {
      const level = levelOf(node.id, new Set());
      (rows[level] ||= []).push(node.id);
    });

    const widestRow = Math.max(1, ...rows.map(row => (row ? row.length : 0)));
    const width = Math.max(760, PAD_X * 2 + widestRow * CARD_W + (widestRow - 1) * GAP_X);
    const height = PAD_Y * 2 + rows.length * CARD_H + Math.max(0, rows.length - 1) * ROW_GAP;

    const positions: Record<string, { x: number; y: number }> = {};
    rows.forEach((row, level) => {
      if (!row) return;
      const rowWidth = row.length * CARD_W + (row.length - 1) * GAP_X;
      const startX = (width - rowWidth) / 2;
      row.forEach((id, index) => {
        positions[id] = {
          x: startX + index * (CARD_W + GAP_X),
          y: PAD_Y + level * (CARD_H + ROW_GAP),
        };
      });
    });

    const edges = roadmap.flatMap(node =>
      node.prerequisites
        .filter(parentId => positions[parentId] && positions[node.id])
        .map(parentId => ({ from: parentId, to: node.id }))
    );

    return { positions, edges, width, height, cardWidth: CARD_W, cardHeight: CARD_H };
  }, [roadmap]);

  if (!category) {
    return (
      <div className="min-h-screen bg-obsidian-500 pt-20 flex items-center justify-center">
        <Card variant="glass" padding="xl" className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-4">Roadmap Not Found</h2>
          <Link to="/explore">
            <Button variant="primary">Browse Skills</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const getNodeStatusClass = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-emerald-500/20 border-emerald-500/50 shadow-lg shadow-emerald-500/10';
      case 'in-progress': return 'bg-electric-purple/20 border-electric-purple/50 shadow-lg shadow-electric-purple/10 ring-4 ring-electric-purple/20';
      case 'available': return 'bg-charcoal-500/50 border-white/10 hover:border-electric-purple/50 hover:shadow-lg';
      case 'locked': return 'bg-charcoal-500/30 border-white/5';
      default: return 'bg-charcoal-500/30 border-white/5';
    }
  };

  const getTopicStatusClass = (topicStatus: string) => {
    switch (topicStatus) {
      case 'completed': return 'bg-emerald-500/20 text-emerald-400';
      case 'in-progress': return 'bg-electric-purple/20 text-purple-200';
      case 'available': return 'bg-sky-500/20 text-sky-400';
      case 'locked': return 'bg-charcoal-500/30 text-charcoal-300';
      default: return 'bg-charcoal-500/30 text-charcoal-300';
    }
  };

  const getTopicButtonStatusClass = (topicStatus: string) => {
    switch (topicStatus) {
      case 'completed': return 'bg-emerald-500/10 border border-emerald-500/20';
      case 'in-progress': return 'bg-electric-purple/10 border border-electric-purple/20';
      case 'available': return 'bg-sky-500/20 border border-sky-500/30';
      case 'locked': return 'bg-charcoal-500/30 border border-white/10';
      default: return 'bg-charcoal-500/30 border border-white/10';
    }
  };

  const getTopicIconClass = (topicStatus: string) => {
    switch (topicStatus) {
      case 'completed': return 'bg-emerald-500';
      case 'in-progress': return 'bg-electric-purple animate-pulse';
      case 'available': return 'bg-sky-500/20 border border-sky-500/30';
      case 'locked': return 'bg-charcoal-500/30 border border-white/10';
      default: return 'bg-charcoal-500/30 border border-white/10';
    }
  };

  const renderVisualMode = () => {
    const selected = selectedNode ? roadmap.find(node => node.id === selectedNode) : undefined;
    const selectedIndex = selected ? roadmap.indexOf(selected) : -1;
    const selectedStatus = selected ? getNodeStatus(selected.id) : 'locked';

    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <p className="text-xs text-charcoal-300">
            Follow the connections from foundation to capstone. Scroll to explore the full path.
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              aria-label="Zoom out"
              onClick={() => setZoom(value => Math.max(0.5, Math.round((value - 0.1) * 10) / 10))}
            >
              <Minimize2 className="w-4 h-4" />
            </Button>
            <span className="text-xs text-charcoal-300 w-10 text-center">{Math.round(zoom * 100)}%</span>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Zoom in"
              onClick={() => setZoom(value => Math.min(1.5, Math.round((value + 0.1) * 10) / 10))}
            >
              <Maximize2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" aria-label="Reset view" onClick={() => setZoom(1)}>
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="overflow-auto rounded-2xl border border-white/10 bg-charcoal-500/30 max-h-[70vh]">
          <div
            className="relative"
            style={{ width: layout.width, height: layout.height, zoom } as React.CSSProperties}
          >
            <svg
              className="absolute inset-0 pointer-events-none"
              width={layout.width}
              height={layout.height}
              aria-hidden="true"
            >
              {layout.edges.map((edge) => {
                const from = layout.positions[edge.from];
                const to = layout.positions[edge.to];
                const x1 = from.x + layout.cardWidth / 2;
                const y1 = from.y + layout.cardHeight;
                const x2 = to.x + layout.cardWidth / 2;
                const y2 = to.y;
                const midY = (y1 + y2) / 2;
                const isCompleted = getNodeStatus(edge.from) === 'completed';

                return (
                  <path
                    key={`${edge.from}-${edge.to}`}
                    d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                    fill="none"
                    stroke={isCompleted ? 'rgba(16,185,129,0.55)' : 'rgba(168,85,247,0.35)'}
                    strokeWidth={2}
                    strokeDasharray={isCompleted ? undefined : '6 6'}
                  />
                );
              })}
            </svg>

            {roadmap.map((node, nodeIndex) => {
              const status = getNodeStatus(node.id);
              const available = isNodeAvailable(node.id);
              const completedTopics = node.topics.filter(t => getTopicStatus(t.id) === 'completed').length;
              const totalNodeTopics = node.topics.length;
              const nodeProgress = totalNodeTopics > 0 ? (completedTopics / totalNodeTopics) * 100 : 0;
              const position = layout.positions[node.id];
              if (!position) return null;
              const isSelected = selectedNode === node.id;

              return (
                <button
                  key={node.id}
                  type="button"
                  className={cn(
                    'absolute text-left rounded-2xl p-4 border-2 transition-all duration-200 flex flex-col',
                    getNodeStatusClass(status),
                    !available && 'opacity-50 cursor-not-allowed',
                    available && 'hover:-translate-y-0.5',
                    isSelected && 'ring-2 ring-electric-purple ring-offset-2 ring-offset-obsidian-500'
                  )}
                  style={{
                    left: position.x,
                    top: position.y,
                    width: layout.cardWidth,
                    height: layout.cardHeight,
                    zIndex: isSelected ? 5 : 1,
                  }}
                  onClick={() => handleNodeClick(node.id, nodeIndex)}
                  aria-pressed={isSelected}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-semibold text-white"
                        style={{ background: category.gradient }}
                      >
                        {nodeIndex + 1}
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-semibold text-white text-sm leading-snug line-clamp-2">{node.title}</h2>
                        <p className="text-xs text-charcoal-300">{node.stage}</p>
                      </div>
                    </div>
                    <StatusBadge status={status} showIcon />
                  </div>

                  <Progress value={nodeProgress} size="sm" variant="purple" className="mb-2" />

                  <div className="flex items-center justify-between text-xs text-charcoal-300 mb-2">
                    <span>{completedTopics}/{totalNodeTopics} topics</span>
                    <span>{formatDuration(node.estimatedHours)}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {node.topics.slice(0, 2).map((topic) => (
                      <span
                        key={topic.id}
                        className={cn(
                          'px-2 py-0.5 rounded text-xs transition-colors max-w-full truncate',
                          getTopicStatusClass(getTopicStatus(topic.id))
                        )}
                      >
                        {topic.title}
                      </span>
                    ))}
                    {node.topics.length > 2 && (
                      <span className="px-2 py-0.5 rounded text-xs bg-charcoal-500/30 text-charcoal-300">
                        +{node.topics.length - 2}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-2 flex items-center justify-between text-xs">
                    <span className={available ? 'text-electric-purple font-medium' : 'text-charcoal-300'}>
                      {available ? 'View topics' : 'Finish previous stage'}
                    </span>
                    {available ? <ChevronRight className="w-4 h-4 text-electric-purple" /> : <Lock className="w-4 h-4 text-charcoal-300" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {selected && (
          <Card variant="glass" padding="lg" className="mt-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-semibold text-white"
                  style={{ background: category.gradient }}
                >
                  {selectedIndex + 1}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-white">{selected.title}</h3>
                    <StatusBadge status={selectedStatus} showIcon />
                  </div>
                  <p className="text-sm text-charcoal-300 line-clamp-2">{selected.description}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedNode(null)}>
                <X className="w-4 h-4" />
                Close
              </Button>
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {selected.topics.map((topic) => {
                const topicStatus = getTopicStatus(topic.id);
                const topicAvailable = topicStatus !== 'locked';

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleTopicClick(topic, selected.id)}
                    disabled={!topicAvailable}
                    className={cn(
                      'w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3',
                      'hover:bg-charcoal-500/50',
                      !topicAvailable && 'opacity-50 cursor-not-allowed',
                      getTopicButtonStatusClass(topicStatus)
                    )}
                  >
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                      getTopicIconClass(topicStatus)
                    )}>
                      {topicStatus === 'completed' && <CheckCircle className="w-4 h-4 text-white" />}
                      {topicStatus === 'in-progress' && <Play className="w-4 h-4 text-white" />}
                      {topicStatus === 'available' && <BookOpen className="w-4 h-4 text-sky-400" />}
                      {topicStatus === 'locked' && <Lock className="w-4 h-4 text-charcoal-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white truncate">{topic.title}</p>
                      <p className="text-xs text-charcoal-300">{formatDuration(topic.estimatedHours)} • {topic.difficulty}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-charcoal-300 flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    );
  };

  const renderListMode = () => {
    return (
      <div className="space-y-4">
        {roadmap.map((node, nodeIndex) => {
          const status = getNodeStatus(node.id);
          const available = isNodeAvailable(node.id);
          const completedTopics = node.topics.filter(t => getTopicStatus(t.id) === 'completed').length;
          const totalNodeTopics = node.topics.length;
          const nodeProgress = totalNodeTopics > 0 ? (completedTopics / totalNodeTopics) * 100 : 0;

          return (
            <Card key={node.id} variant="glass" hover padding="lg" className={cn(!available && 'opacity-50')}>
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: category.gradient }}>
                    <span className="font-display font-bold text-white">{nodeIndex + 1}</span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-3 mb-1">
                      <h3 className="font-semibold text-white">{node.title}</h3>
                      <StatusBadge status={status} />
                      <DifficultyBadge difficulty={node.difficulty} showIcon={false} />
                    </div>
                    <p className="text-charcoal-300 text-sm">{node.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 lg:w-64">
                  <Progress value={nodeProgress} size="md" variant="purple" showLabel className="flex-1" />
                </div>

                <div className="flex items-center gap-3 text-sm text-charcoal-300 lg:w-48">
                  <span>{completedTopics}/{totalNodeTopics} topics</span>
                  <span>{formatDuration(node.estimatedHours)}</span>
                </div>

                <div className="flex items-center gap-2 lg:w-32">
                  {available ? (
                    <Button
                      variant={expandedNode === node.id ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => handleNodeClick(node.id, nodeIndex)}
                      rightIcon={expandedNode === node.id ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    >
                      {expandedNode === node.id ? 'Collapse' : 'Expand'}
                    </Button>
                  ) : (
                    <Badge variant="default" size="sm">Locked</Badge>
                  )}
                </div>
              </div>

              {expandedNode === node.id && (
                <div className="mt-6 pt-6 border-t border-white/10 animate-slide-down">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {node.topics.map((topic) => {
                      const topicStatus = getTopicStatus(topic.id);
                      const topicAvailable = topicStatus !== 'locked';
                      
                      return (
                        <button
                          key={topic.id}
                          onClick={(e) => { e.stopPropagation(); handleTopicClick(topic, node.id); }}
                          disabled={!topicAvailable}
                          className={cn(
                            'p-4 rounded-xl transition-all duration-200 text-left h-full flex flex-col',
                            'hover:bg-charcoal-500/50',
                            !topicAvailable && 'opacity-50 cursor-not-allowed',
                            getTopicButtonStatusClass(topicStatus)
                          )}
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <div className={cn(
                              'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                              getTopicIconClass(topicStatus)
                            )}>
                              {topicStatus === 'completed' && <CheckCircle className="w-5 h-5 text-white" />}
                              {topicStatus === 'in-progress' && <Play className="w-5 h-5 text-white" />}
                              {topicStatus === 'available' && <BookOpen className="w-5 h-5 text-sky-400" />}
                              {topicStatus === 'locked' && <Lock className="w-5 h-5 text-charcoal-300" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-white truncate">{topic.title}</p>
                              <p className="text-xs text-charcoal-300">{formatDuration(topic.estimatedHours)} • {topic.difficulty}</p>
                            </div>
                          </div>
                          <p className="text-sm text-charcoal-300 line-clamp-2 flex-1">{topic.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <DifficultyBadge difficulty={topic.difficulty} showIcon={false} />
                            <Badge variant="outline" size="sm">{topic.resources.length} resources</Badge>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20">
      <div className="section-container pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <Link to="/explore" className="inline-flex items-center gap-2 text-charcoal-300 hover:text-electric-purple transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to {category.name}
          </Link>
          <div className="flex items-center gap-2">
            <Button variant={viewMode === 'visual' ? 'primary' : 'ghost'} size="sm" onClick={() => setViewMode('visual')}>
              Visual
            </Button>
            <Button variant={viewMode === 'list' ? 'primary' : 'ghost'} size="sm" onClick={() => setViewMode('list')}>
              List
            </Button>
          </div>
        </div>

        <Card variant="gradient" padding="lg" className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br" style={{ background: category.gradient }}>
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{category.name} Roadmap</h1>
                  <p className="text-charcoal-200">Interactive learning path from beginner to advanced</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <Badge variant="purple">{roadmap.length} Stages</Badge>
                <Badge variant="outline">{roadmap.reduce((sum, n) => sum + n.topics.length, 0)} Topics</Badge>
                <Badge variant="outline">{formatDuration(roadmap.reduce((sum, n) => sum + n.estimatedHours, 0))}</Badge>
                <DifficultyBadge difficulty={category.difficulty} />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <div className="text-center">
                <div className="relative w-20 h-20 mx-auto">
                  <svg className="w-full h-full transform -rotate-90">
                    <defs>
                      <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
                    <circle cx="50%" cy="50%" r="32" stroke="rgba(255,255,255,0.1)" strokeWidth="8" fill="none" />
                    <circle
                      cx="50%" cy="50%" r="32"
                      stroke="url(#progress-gradient)"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={201}
                      strokeDashoffset={201 * (1 - overallProgress / 100)}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-display font-bold text-white">{overallProgress}%</span>
                  </div>
                </div>
                <p className="text-sm text-charcoal-300 mt-2">Overall Progress</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-display font-bold text-white">{completedCount}</div>
                <p className="text-sm text-charcoal-300">Topics Completed</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-display font-bold text-white">{getCurrentStreak(state.userProfile?.streakDays, state.userProfile?.lastActiveDate)}</div>
                <p className="text-sm text-charcoal-300">Day Streak</p>
              </div>
            </div>
          </div>
        </Card>

        {skillId && !DETAILED_CATEGORIES.has(skillId) && (
          <Card variant="glass" padding="lg" className="mb-6 border-amber-500/30 bg-amber-500/10">
            <p className="text-amber-300 font-medium mb-1">Preview roadmap</p>
            <p className="text-sm text-charcoal-200">This is an introductory preview roadmap. Some topics may have limited resources while the full track is being expanded. For the most complete experience, try Python, Web Development, or AI/ML.</p>
          </Card>
        )}
        {viewMode === 'visual' ? renderVisualMode() : renderListMode()}
      </div>
    </div>
  );
}


