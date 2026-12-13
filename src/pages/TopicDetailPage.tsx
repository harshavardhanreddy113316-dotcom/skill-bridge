import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Target, CheckCircle, ExternalLink, Book, Play, Bookmark, BookmarkCheck, Dumbbell, Lightbulb, ChevronRight, ChevronDown } from 'lucide-react';
import { getRoadmap } from '../data/roadmaps';
import { getSkillCategory } from '../data/skillCategories';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge, DifficultyBadge, ResourceTypeBadge, StatusBadge } from '../components/ui/Badge';
import { Progress } from '../components/ui/Progress';
import { cn, formatDuration, getResourceTypeIcon } from '../utils/helpers';

export function TopicDetailPage() {
  const { skillId: rawSkillId, topicId } = useParams<{ skillId: string; topicId: string }>();
  const skillId = rawSkillId as import('../types').SkillCategory | undefined;
  const category = skillId ? getSkillCategory(skillId) : undefined;
  const baseRoadmap = skillId ? getRoadmap(skillId) : [];
  const { state, actions } = useApp();
  const roadmap = (state.currentSkill === skillId && state.currentRoadmap.length > 0) ? state.currentRoadmap : baseRoadmap;

  const [activeTab, setActiveTab] = useState<'learn' | 'resources' | 'books' | 'practice' | 'projects'>('learn');
  const [expandedResources, setExpandedResources] = useState<string[]>([]);

  useEffect(() => {
    if (skillId && !state.isLoading && state.currentSkill !== skillId) {
      actions.selectSkill(skillId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillId, state.isLoading, state.currentSkill]);

  let currentTopic: any = null;
  let currentNode: any = null;
  let topicIndex = -1;
  let nodeIndex = -1;

  roadmap.forEach((node, nIdx) => {
    const topic = node.topics.find((t: any) => t.id === topicId);
    if (topic) {
      currentTopic = topic;
      currentNode = node;
      topicIndex = node.topics.indexOf(topic);
      nodeIndex = nIdx;
    }
  });

  const progress = skillId ? state.userProgress[skillId] : undefined;
  const topicStatus = (topicId && progress?.topics[topicId]) || (currentTopic?.status ?? (nodeIndex === 0 && topicIndex === 0 ? 'available' : 'locked'));
  const isCompleted = topicStatus === 'completed';
  const isInProgress = topicStatus === 'in-progress';

  const handleStatusChange = (newStatus: import('../types').TopicStatus) => {
    if (skillId && topicId) {
      actions.updateTopicStatus(skillId, topicId, newStatus);
    }
  };

  const toggleResource = (resourceId: string) => {
    setExpandedResources(prev =>
      prev.includes(resourceId) ? prev.filter(id => id !== resourceId) : [...prev, resourceId]
    );
  };

  const saveResource = (resource: any) => {
    if (!skillId || !topicId) return;
    const id = `saved-${resource.id}`;
    if (state.savedResources.some(r => r.id === id)) { actions.unsaveResource(id); return; }
    actions.saveResource({ id, resourceId: resource.id, skillId, topicId, savedAt: new Date().toISOString() });
  };

  const saveBook = (book: any) => {
    if (!skillId || !topicId) return;
    const id = `saved-${book.id}`;
    if (state.savedBooks.some(b => b.id === id)) { actions.unsaveBook(id); return; }
    actions.saveBook({ id, bookId: book.id, skillId, topicId, savedAt: new Date().toISOString() });
  };

  if (!category || !currentTopic) {
    return (
      <div className="min-h-screen bg-obsidian-500 pt-20 flex items-center justify-center">
        <Card variant="glass" padding="xl" className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-4">Topic Not Found</h2>
          <Link to={`/roadmaps/${skillId}`}>
            <Button variant="primary">Back to Roadmap</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const prevTopic = nodeIndex > 0 ? roadmap[nodeIndex - 1].topics[roadmap[nodeIndex - 1].topics.length - 1] : null;
  const nextTopic = topicIndex < currentNode.topics.length - 1
    ? currentNode.topics[topicIndex + 1]
    : nodeIndex < roadmap.length - 1
      ? roadmap[nodeIndex + 1].topics[0]
      : null;

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20 pb-12">
      <div className="section-container">
        <Link to={`/roadmaps/${skillId}`} className="inline-flex items-center gap-2 text-charcoal-300 hover:text-electric-purple mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Roadmap
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: category.gradient }}>
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <Badge variant="purple">{category.name}</Badge>
              <p className="text-sm text-charcoal-300">{currentNode.title} • {currentNode.stage}</p>
            </div>
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">{currentTopic.title}</h1>
          <p className="text-charcoal-200 max-w-3xl mb-4">{currentTopic.description}</p>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={topicStatus} />
            <DifficultyBadge difficulty={currentTopic.difficulty} />
            <Badge variant="outline">{formatDuration(currentTopic.estimatedHours)}</Badge>
            <Badge variant="outline">{currentTopic.concepts.length} concepts</Badge>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <Tabs value={activeTab} onChange={(v) => setActiveTab(v)} className="mb-6">
              {([
                { id: 'learn' as const, label: "What You'll Learn", icon: Target },
                { id: 'resources' as const, label: 'Resources', icon: BookOpen },
                { id: 'books' as const, label: 'Books', icon: Book },
                { id: 'practice' as const, label: 'Practice', icon: Dumbbell },
                { id: 'projects' as const, label: 'Projects', icon: Lightbulb },
              ]).map((tab) => (
                <TabTrigger key={tab.id} value={tab.id} icon={tab.icon}>
                  {tab.label}
                </TabTrigger>
              ))}
            </Tabs>

            <div
              role="tabpanel"
              id={`topic-panel-${activeTab}`}
              aria-labelledby={`topic-tab-${activeTab}`}
              tabIndex={0}
            >
              {activeTab === 'learn' && (
                <LearnTab topic={currentTopic} />
              )}

              {activeTab === 'resources' && (
                <ResourcesTab topic={currentTopic} expandedResources={expandedResources} onToggle={toggleResource} onSave={saveResource} savedIds={state.savedResources.map(r => r.resourceId)} />
              )}

              {activeTab === 'books' && (
                <BooksTab topic={currentTopic} onSave={saveBook} savedBookIds={state.savedBooks.map(b => b.bookId)} />
              )}

              {activeTab === 'practice' && (
                <PracticeTab topic={currentTopic} />
              )}

              {activeTab === 'projects' && (
                <ProjectsTab topic={currentTopic} />
              )}
            </div>

            <CompletionTab
              isCompleted={isCompleted}
              isInProgress={isInProgress}
              isLocked={topicStatus === 'locked'}
              onStatusChange={handleStatusChange}
              prevTopic={prevTopic}
              nextTopic={nextTopic}
              skillId={skillId!}
            />
          </div>

          <Sidebar
            topic={currentTopic}
            category={category}
            node={currentNode}
            topicStatus={topicStatus}
            isCompleted={isCompleted}
            onSwitchTab={setActiveTab}
          />
        </div>
      </div>
    </div>
  );
}

interface TabsProps<T extends string> {
  children: React.ReactNode;
  value: T;
  onChange: (v: T) => void;
  className?: string;
}

function Tabs<T extends string>({ children, value, onChange, className }: TabsProps<T>) {
  const values = React.Children.toArray(children).flatMap((child) =>
    React.isValidElement<{ value: T }>(child) ? [child.props.value] : []
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = values.indexOf(value);
    let nextIndex = currentIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % values.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + values.length) % values.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = values.length - 1;
    else return;

    event.preventDefault();
    const nextValue = values[nextIndex];
    onChange(nextValue);
    document.getElementById(`topic-tab-${nextValue}`)?.focus();
  };

  return (
    <div
      className={cn('flex flex-wrap gap-2 border-b border-white/10 pb-2', className)}
      role="tablist"
      aria-label="Topic sections"
      onKeyDown={handleKeyDown}
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement<{ value: T; active?: boolean; onClick?: () => void }>(child)) return child;
        return React.cloneElement(child, {
          active: child.props.value === value,
          onClick: () => onChange(child.props.value),
        });
      })}
    </div>
  );
}

interface TabTriggerProps {
  value: string;
  active?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  onClick?: () => void;
}

function TabTrigger({ value, active = false, icon: Icon, children, onClick }: TabTriggerProps) {
  return (
    <button
      type="button"
      role="tab"
      id={`topic-tab-${value}`}
      aria-controls={`topic-panel-${value}`}
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
        active
          ? 'bg-electric-purple/20 text-purple-200 border-b-2 border-electric-purple'
          : 'text-charcoal-300 hover:text-white hover:bg-charcoal-500/50'
      )}
    >
      <Icon className="w-4 h-4" />
      {children}
    </button>
  );
}

function LearnTab({ topic }: { topic: any }) {
  return (
    <div className="space-y-6">
      <Card variant="glass" padding="lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-electric-purple" />
            What You'll Learn
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium text-white mb-2">Overview</h3>
            <p className="text-charcoal-200 leading-relaxed">{topic.description}</p>
          </div>
          <div>
            <h3 className="font-medium text-white mb-2">Why This Matters</h3>
            <p className="text-charcoal-200 leading-relaxed">{topic.whyItMatters}</p>
          </div>
          <div>
            <h3 className="font-medium text-white mb-2">Key Concepts</h3>
            <div className="flex flex-wrap gap-2">
              {topic.concepts.map((concept: string, i: number) => (
                <Badge key={i} variant="purple">{concept}</Badge>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-medium text-white mb-2">Learning Outcomes</h3>
            <ul className="space-y-2">
              {topic.learningOutcomes.map((outcome: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-charcoal-200">
                  <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ResourcesTab({ topic, expandedResources, onToggle, onSave, savedIds }: { topic: any; expandedResources: string[]; onToggle: (id: string) => void; onSave: (resource: any) => void; savedIds: string[] }) {
  return (
    <div className="space-y-4">
      {topic.resources.map((resource: any) => {
        const isExpanded = expandedResources.includes(resource.id);
        const isSaved = savedIds.includes(resource.id);
        return (
          <Card key={resource.id} variant="glass" padding="lg" className="group">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="flex items-start gap-4 min-w-0 flex-1">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-electric-purple/20">
                  <span className="text-xl">{getResourceTypeIcon(resource.type)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start flex-wrap gap-2 sm:gap-3 mb-2">
                    <h2 className="font-semibold text-white">{resource.name}</h2>
                    <ResourceTypeBadge type={resource.type} isFree={resource.isFree} isFreemium={resource.isFreemium} />
                  </div>
                  <p className="text-charcoal-300 mb-3">{resource.description}</p>
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="text-charcoal-300">{resource.platform}</span>
                    {resource.duration && <span className="text-charcoal-400">{resource.duration}</span>}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <Button variant="ghost" size="sm" onClick={() => onToggle(resource.id)} aria-label={`${isExpanded ? 'Hide' : 'Show'} details for ${resource.name}`}>
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </Button>
                <Button variant={isSaved ? 'primary' : 'secondary'} size="sm" onClick={() => onSave(resource)} leftIcon={isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}>
                  {isSaved ? 'Saved' : 'Save'}
                </Button>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-charcoal-500/50 text-charcoal-300 hover:text-white hover:bg-electric-purple/20 transition-colors"
                  aria-label={`Open ${resource.name}`}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {isExpanded && (
              <div className="mt-4 pt-4 border-t border-white/10 animate-slide-down grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-charcoal-400 mb-1">Type</p>
                  <p className="text-white capitalize">{resource.type.replace('-', ' ')}</p>
                </div>
                <div>
                  <p className="text-xs text-charcoal-400 mb-1">Platform</p>
                  <p className="text-white">{resource.platform}</p>
                </div>
                <div>
                  <p className="text-xs text-charcoal-400 mb-1">Access</p>
                  <p className="text-white">
                    {resource.isFree ? 'Free' : resource.isFreemium ? 'Freemium' : 'Paid'}
                  </p>
                </div>
                {resource.duration && (
                  <div>
                    <p className="text-xs text-charcoal-400 mb-1">Duration</p>
                    <p className="text-white">{resource.duration}</p>
                  </div>
                )}
              </div>
            )}
          </Card>
        );
      })}
      {topic.resources.length === 0 && (
        <Card variant="glass" padding="lg" className="text-center">
          <BookOpen className="w-12 h-12 text-charcoal-400 mx-auto mb-4" />
          <p className="text-charcoal-300">No resources available for this topic yet.</p>
        </Card>
      )}
    </div>
  );
}

function BooksTab({ topic, onSave, savedBookIds }: { topic: any; onSave: (book: any) => void; savedBookIds: string[] }) {
  return (
    <div className="space-y-4">
      {topic.books.length > 0 ? (
        topic.books.map((book: any) => (
          <Card key={book.id} variant="glass" padding="lg">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="w-20 h-28 rounded-xl flex-shrink-0" style={{ background: `linear-gradient(135deg, ${book.coverColor}, ${book.coverColor}dd)` }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="font-semibold text-white truncate">{book.title}</h2>
                  <Badge variant={book.priceType === 'free' ? 'success' : book.priceType === 'library' ? 'info' : 'outline'} size="sm">
                    {book.priceType === 'free' ? 'Free' : book.priceType === 'library' ? 'Library' : 'Paid'}
                  </Badge>
                  <DifficultyBadge difficulty={book.difficulty} showIcon={false} />
                </div>
                <p className="text-charcoal-300 mb-2">{book.description}</p>
                <p className="text-xs text-charcoal-400 mb-2">by {book.author}{book.price ? ` • ${book.price}` : ''}</p>
                <p className="text-sm text-charcoal-300 mb-3">{book.whyUseful}</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {book.conceptsCovered.slice(0, 4).map((concept: string, i: number) => (
                    <Badge key={i} variant="outline" size="sm">{concept}</Badge>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant={savedBookIds.includes(book.id) ? 'primary' : 'secondary'} size="sm" onClick={() => onSave(book)} leftIcon={savedBookIds.includes(book.id) ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}>
                    {savedBookIds.includes(book.id) ? 'Saved' : 'Save'}
                  </Button>
                  {book.freeAccessUrl && (
                    <a href={book.freeAccessUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-electric-purple hover:text-electric-violet">
                      <ExternalLink className="w-3 h-3" />
                      Read Free
                    </a>
                  )}
                  {book.purchaseUrl && (
                    <a href={book.purchaseUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-charcoal-300 hover:text-white">
                      <ExternalLink className="w-3 h-3" />
                      Purchase
                    </a>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))
      ) : (
        <Card variant="glass" padding="lg" className="text-center">
          <Book className="w-12 h-12 text-charcoal-400 mx-auto mb-4" />
          <p className="text-charcoal-300">No book recommendations for this topic yet.</p>
        </Card>
      )}
    </div>
  );
}

function PracticeTab({ topic }: { topic: any }) {
  return (
    <div className="space-y-4">
      {topic.practiceExercises.length > 0 ? (
        topic.practiceExercises.map((exercise: any) => (
          <Card key={exercise.id} variant="glass" padding="lg">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-amber-500/20">
                <Dumbbell className="w-5 h-5 text-amber-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="font-semibold text-white">{exercise.title}</h2>
                  <DifficultyBadge difficulty={exercise.difficulty} showIcon={false} />
                  <Badge variant="outline" size="sm">{exercise.estimatedMinutes} min</Badge>
                </div>
                <p className="text-charcoal-300 mb-3">{exercise.description}</p>
                <div className="flex items-center gap-3 text-sm text-charcoal-400">
                  <span>Type: {exercise.type}</span>
                  {exercise.resources && exercise.resources.length > 0 && (
                    <span>{exercise.resources.length} reference(s)</span>
                  )}
                </div>
              </div>
              <Badge variant="outline" size="sm">Practice prompt</Badge>
            </div>
          </Card>
        ))
      ) : (
        <Card variant="glass" padding="lg" className="text-center">
          <Dumbbell className="w-12 h-12 text-charcoal-400 mx-auto mb-4" />
          <p className="text-charcoal-300">No practice exercises for this topic yet.</p>
        </Card>
      )}
    </div>
  );
}

function ProjectsTab({ topic }: { topic: any }) {
  return (
    <div className="space-y-4">
      {topic.projectIdeas.length > 0 ? (
        topic.projectIdeas.map((project: any) => (
          <Card key={project.id} variant="glass" padding="lg">
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-electric-purple/20">
                <Lightbulb className="w-5 h-5 text-electric-purple" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="font-semibold text-white">{project.title}</h2>
                  <DifficultyBadge difficulty={project.difficulty} showIcon={false} />
                  <Badge variant="outline" size="sm">{formatDuration(project.estimatedHours)}</Badge>
                </div>
                <p className="text-charcoal-300 mb-3">{project.description}</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {project.skillsRequired.slice(0, 4).map((skill: string, i: number) => (
                    <Badge key={i} variant="purple" size="sm">{skill}</Badge>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {project.toolsRequired.slice(0, 3).map((tool: string, i: number) => (
                    <Badge key={i} variant="outline" size="sm">{tool}</Badge>
                  ))}
                </div>
                <p className="text-sm text-charcoal-400 mb-3"><strong>Outcome:</strong> {project.expectedOutcome}</p>
                {project.steps.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-charcoal-400 mb-1">Implementation steps</p>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-charcoal-300">
                      {project.steps.map((step: string) => <li key={step}>{step}</li>)}
                    </ol>
                  </div>
                )}
                {project.extensions.length > 0 && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-charcoal-400 mb-1">Extensions</p>
                    <div className="flex flex-wrap gap-2">
                      {project.extensions.map((extension: string) => (
                        <Badge key={extension} variant="outline" size="sm">{extension}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <Badge variant="outline" size="sm">Project brief</Badge>
            </div>
          </Card>
        ))
      ) : (
        <Card variant="glass" padding="lg" className="text-center">
          <Lightbulb className="w-12 h-12 text-charcoal-400 mx-auto mb-4" />
          <p className="text-charcoal-300">No project ideas for this topic yet.</p>
        </Card>
      )}
    </div>
  );
}

function CompletionTab({ isCompleted, isInProgress, isLocked, onStatusChange, prevTopic, nextTopic, skillId }: { isCompleted: boolean; isInProgress: boolean; isLocked: boolean; onStatusChange: (status: string) => void; prevTopic: any; nextTopic: any; skillId: string }) {
  return (
    <Card variant="gradient" padding="lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          Mark Completion
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLocked && (
          <p className="rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
            This topic is locked. Complete the prerequisite stages on the roadmap before starting it.
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <Button
            variant={isInProgress ? 'primary' : 'secondary'}
            size="lg"
            className="w-full sm:flex-1"
            disabled={isLocked}
            onClick={() => onStatusChange('in-progress')}
            leftIcon={<Play className="w-5 h-5" />}
          >
            {isInProgress ? 'In Progress' : 'Start Learning'}
          </Button>
          <Button
            variant={isCompleted ? 'primary' : 'secondary'}
            size="lg"
            className="w-full sm:flex-1"
            disabled={isLocked}
            onClick={() => onStatusChange(isCompleted ? 'in-progress' : 'completed')}
            leftIcon={isCompleted ? <ChevronRight className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          >
            {isCompleted ? 'Mark Incomplete' : 'Mark Complete'}
          </Button>
        </div>

        <div className="pt-4 border-t border-white/10">
          <p className="text-sm text-charcoal-300 mb-3">Navigation</p>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            {prevTopic ? (
              <Link to={`/learn/${skillId}/${prevTopic.id}`} className="flex items-center gap-2 text-electric-purple hover:text-electric-violet text-sm font-medium">
                <ArrowLeft className="w-4 h-4" />
                Previous: {prevTopic.title}
              </Link>
            ) : (
              <span className="text-charcoal-400 text-sm">First topic</span>
            )}
            {nextTopic ? (
              <Link to={`/learn/${skillId}/${nextTopic.id}`} className="flex items-center gap-2 text-electric-purple hover:text-electric-violet text-sm font-medium sm:text-right">
                Next: {nextTopic.title}
                <span className="w-4 h-4">→</span>
              </Link>
            ) : (
              <span className="text-charcoal-400 text-sm sm:text-right">Last topic</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Sidebar({ topic, category, node, topicStatus, isCompleted, onSwitchTab }: { topic: any; category: any; node: any; topicStatus: string; isCompleted: boolean; onSwitchTab: (tab: 'learn' | 'resources' | 'books' | 'practice' | 'projects') => void }) {
  return (
    <div className="sticky top-24 space-y-6">
      <Card variant="glass" padding="lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: category.gradient }}>
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-white">{topic.title}</h3>
            <StatusBadge status={topicStatus as any} showIcon />
          </div>
        </div>
        <Progress value={isCompleted ? 100 : topicStatus === 'in-progress' ? 50 : 0} variant="purple" showLabel label="Progress" />
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div className="p-3 bg-charcoal-500/30 rounded-xl">
            <div className="text-2xl font-display font-bold text-white">{topic.estimatedHours}h</div>
            <div className="text-xs text-charcoal-300">Estimated Time</div>
          </div>
          <div className="p-3 bg-charcoal-500/30 rounded-xl">
            <div className="text-2xl font-display font-bold text-white">{topic.concepts.length}</div>
            <div className="text-xs text-charcoal-300">Concepts</div>
          </div>
          <div className="p-3 bg-charcoal-500/30 rounded-xl">
            <div className="text-2xl font-display font-bold text-white">{topic.resources.length}</div>
            <div className="text-xs text-charcoal-300">Resources</div>
          </div>
        </div>
      </Card>

      <Card variant="glass" padding="lg">
        <h2 className="font-semibold text-white mb-4">Quick Actions</h2>
        <div className="space-y-2">
          {topic.resources[0] ? (
            <a href={topic.resources[0].url} target="_blank" rel="noopener noreferrer" className="block">
              <Button variant="secondary" fullWidth leftIcon={<ExternalLink className="w-4 h-4" />}>
                Open First Resource
              </Button>
            </a>
          ) : (
            <Button variant="secondary" fullWidth disabled leftIcon={<ExternalLink className="w-4 h-4" />}>
              No Resource Available
            </Button>
          )}
          <Button variant="outline" fullWidth leftIcon={<Book className="w-4 h-4" />} onClick={() => onSwitchTab('books')}>
            View Recommended Books
          </Button>
          <Button variant="outline" fullWidth leftIcon={<Dumbbell className="w-4 h-4" />} onClick={() => onSwitchTab('practice')}>
            View Practice Exercises
          </Button>
          <Button variant="outline" fullWidth leftIcon={<Lightbulb className="w-4 h-4" />} onClick={() => onSwitchTab('projects')}>
            View Project Ideas
          </Button>
        </div>
      </Card>

      <Card variant="glass" padding="lg">
        <h2 className="font-semibold text-white mb-4">Related Topics</h2>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {node.topics.filter((t: any) => t.id !== topic.id).slice(0, 5).map((related: any) => (
            <Link key={related.id} to={`/learn/${category.id}/${related.id}`} className="block p-3 rounded-xl bg-charcoal-500/30 hover:bg-charcoal-500/50 transition-colors">
              <p className="font-medium text-white truncate">{related.title}</p>
              <p className="text-xs text-charcoal-300">{formatDuration(related.estimatedHours)} • {related.difficulty}</p>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}



