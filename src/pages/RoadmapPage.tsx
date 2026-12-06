import React, { useState, useRef, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, ChevronDown, BookOpen, Clock, Target, CheckCircle, Lock, Play, Pause, X, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { getRoadmap } from '../data/roadmaps';
import { getSkillCategory } from '../data/skillCategories';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge, StatusBadge, DifficultyBadge } from '../components/ui/Badge';
import { Progress, CircularProgress } from '../components/ui/Progress';
import { cn, formatDuration } from '../utils/helpers';

interface RoadmapNodePosition {
  x: number;
  y: number;
}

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
  const [showCompleted, setShowCompleted] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (skillId && category) {
      actions.selectSkill(skillId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillId]);

  const getNodeStatus = (nodeId: string) => {
    const node = roadmap.find(n => n.id === nodeId);
    if (progress?.roadmapNodes[nodeId]) return progress.roadmapNodes[nodeId];
    return node?.status ?? ('locked' as const);
  };

  const getTopicStatus = (topicId: string) => {
    if (progress?.topics[topicId]) return progress.topics[topicId];
    for (const node of roadmap) {
      const topic = node.topics.find(t => t.id === topicId);
      if (topic) return topic.status;
    }
    return 'locked' as const;
  };

  const isNodeAvailable = (nodeId: string, nodeIndex: number) => {
    const status = getNodeStatus(nodeId);
    if (status !== 'locked') return true;
    if (nodeIndex === 0) return true;
    const prevNode = roadmap[nodeIndex - 1];
    const prevStatus = getNodeStatus(prevNode.id);
    return prevStatus === 'completed' || prevStatus === 'in-progress' || prevStatus === 'available';
  };

  const handleNodeClick = (nodeId: string, nodeIndex: number) => {
    if (!isNodeAvailable(nodeId, nodeIndex)) return;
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
      case 'in-progress': return 'bg-electric-purple/20 text-electric-purple';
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
    return (
      <div className="relative">
        <div
          ref={containerRef}
          className="relative min-h-[600px] bg-charcoal-500/30 rounded-2xl border border-white/10 overflow-hidden"
          style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`, transformOrigin: 'center center' }}
          onWheel={(e) => {
            e.preventDefault();
            if (e.ctrlKey || e.metaKey) {
              setZoom(prev => Math.max(0.5, Math.min(2, prev - e.deltaY * 0.001)));
            }
          }}
        >
          {roadmap.map((node, nodeIndex) => {
            const status = getNodeStatus(node.id);
            const available = isNodeAvailable(node.id, nodeIndex);
            const completedTopics = node.topics.filter(t => getTopicStatus(t.id) === 'completed').length;
            const totalNodeTopics = node.topics.length;
            const nodeProgress = totalNodeTopics > 0 ? (completedTopics / totalNodeTopics) * 100 : 0;

            return (
              <div
                key={node.id}
                className="absolute pointer-events-auto transition-all duration-300"
                style={{
                  left: node.position.x,
                  top: node.position.y,
                  zIndex: expandedNode === node.id ? 10 : 1,
                }}
              >
                <div
                  className={cn(
                    'relative w-64 cursor-pointer',
                    !available && 'opacity-50 cursor-not-allowed',
                    expandedNode === node.id && 'z-10'
                  )}
                  onClick={() => handleNodeClick(node.id, nodeIndex)}
                >
                  <div className={cn(
                    'rounded-2xl p-4 transition-all duration-300 border-2',
                    getNodeStatusClass(status)
                  )}
                  onMouseEnter={(e) => e.stopPropagation()}
                  onMouseLeave={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: category.gradient }}>
                          <span className="text-sm">{nodeIndex + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-white">{node.title}</h4>
                          <p className="text-xs text-charcoal-300">{node.stage}</p>
                        </div>
                      </div>
                      <StatusBadge status={status} showIcon />
                    </div>

                    <Progress value={nodeProgress} size="sm" variant="purple" className="mb-3" />

                    <div className="flex items-center justify-between text-xs text-charcoal-300 mb-3">
                      <span>{completedTopics}/{totalNodeTopics} topics</span>
                      <span>{formatDuration(node.estimatedHours)}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {node.topics.slice(0, 3).map((topic) => (
                        <span
                          key={topic.id}
                          className={cn(
                            'px-2 py-0.5 rounded text-xs transition-colors',
                            getTopicStatusClass(getTopicStatus(topic.id))
                          )}
                        >
                          {topic.title}
                        </span>
                      ))}
                      {node.topics.length > 3 && (
                        <span className="px-2 py-0.5 rounded text-xs bg-charcoal-500/30 text-charcoal-300">
                          +{node.topics.length - 3}
                        </span>
                      )}
                    </div>

                    {expandedNode === node.id && (
                      <div className="mt-4 pt-4 border-t border-white/10 animate-slide-down">
                        <div className="space-y-2">
                          {node.topics.map((topic) => {
                            const topicStatus = getTopicStatus(topic.id);
                            const topicAvailable = topicStatus !== 'locked';
                            
                            return (
                              <button
                                key={topic.id}
                                onClick={(e) => { e.stopPropagation(); handleTopicClick(topic, node.id); }}
                                disabled={!topicAvailable}
                                className={cn(
                                  'w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3',
                                  'hover:bg-charcoal-500/50',
                                  !topicAvailable && 'opacity-50 cursor-not-allowed',
                                  getTopicButtonStatusClass(topicStatus)
                                )}
                              >
                                <div className={cn(
                                  'w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0',
                                  getTopicIconClass(topicStatus)
                                )}>
                                  {topicStatus === 'completed' && <CheckCircle className="w-4 h-4 text-white" />}
                                  {topicStatus === 'in-progress' && <Play className="w-4 h-4 text-white" />}
                                  {topicStatus === 'available' && <BookOpen className="w-4 h-4 text-sky-400" />}
                                  {topicStatus === 'locked' && <Lock className="w-4 h-4 text-charcoal-300" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium text-white truncate">{topic.title}</p>
                                  <p className="text-xs text-charcoal-300">{formatDuration(topic.estimatedHours)} â€¢ {topic.difficulty}</p>
                                </div>
                                <ChevronRight className="w-4 h-4 text-charcoal-300" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {expandedNode !== node.id && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setExpandedNode(node.id); }}
                        className="mt-2 w-full text-xs text-electric-purple hover:text-electric-violet font-medium flex items-center justify-center gap-1"
                      >
                        <ChevronDown className="w-4 h-4" />
                        Expand
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="absolute bottom-4 right-4 flex flex-col gap-2">
          <Button variant="secondary" size="sm" onClick={() => setZoom(Math.min(2, zoom + 0.2))}>
            <Maximize2 className="w-4 h-4" />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}>
            <Minimize2 className="w-4 h-4" />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  };

  const renderListMode = () => {
    return (
      <div className="space-y-4">
        {roadmap.map((node, nodeIndex) => {
          const status = getNodeStatus(node.id);
          const available = isNodeAvailable(node.id, nodeIndex);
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
                    <div className="flex items-center gap-3 mb-1">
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
                              <p className="text-xs text-charcoal-300">{formatDuration(topic.estimatedHours)} â€¢ {topic.difficulty}</p>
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
        <div className="flex items-center justify-between mb-8">
          <Link to="/explore" className="inline-flex items-center gap-2 text-charcoal-300 hover:text-electric-purple transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to {category.name}
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setViewMode('visual')}>
              Visual
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setViewMode('list')}>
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
                  <h1 className="font-display text-3xl font-bold text-white">{category.name} Roadmap</h1>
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
            <div className="flex items-center gap-6">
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
                <div className="text-3xl font-display font-bold text-white">{state.userProfile?.streakDays || 0}</div>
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


