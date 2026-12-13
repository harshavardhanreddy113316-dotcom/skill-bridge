import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, Clock, CheckCircle, Book, Zap, Shield, Brain, Code, Globe, BarChart3, Palette, Smartphone, Terminal, Cloud, Cpu, Gamepad2, Link2 } from 'lucide-react';
import { getSkillCategory } from '../data/skillCategories';
import { getRoadmap } from '../data/roadmaps';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { formatDuration } from '../utils/helpers';

const DETAILED_CATEGORIES = new Set(['python','web-dev','ai-ml']);

const categoryIcons: Record<string, React.ReactNode> = {
  'ai-ml': <Brain className="w-8 h-8" />,
  'python': <Code className="w-8 h-8" />,
  'web-dev': <Globe className="w-8 h-8" />,
  'cybersecurity': <Shield className="w-8 h-8" />,
  'data-science': <BarChart3 className="w-8 h-8" />,
  'ui-ux': <Palette className="w-8 h-8" />,
  'mobile-dev': <Smartphone className="w-8 h-8" />,
  'linux-os': <Terminal className="w-8 h-8" />,
  'cloud-devops': <Cloud className="w-8 h-8" />,
  'electronics-iot': <Cpu className="w-8 h-8" />,
  'game-dev': <Gamepad2 className="w-8 h-8" />,
  'blockchain-web3': <Link2 className="w-8 h-8" />,
};

export function SkillDetailPage() {
  const { skillId } = useParams<{ skillId: string }>();
  const category = getSkillCategory(skillId || '');
  const roadmap = getRoadmap(skillId || '');

  if (!category) {
    return (
      <div className="min-h-screen bg-obsidian-500 pt-20 flex items-center justify-center">
        <Card variant="glass" padding="xl" className="text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-4">Skill Not Found</h2>
          <p className="text-charcoal-300 mb-6">The skill you're looking for doesn't exist.</p>
          <Link to="/explore">
            <Button variant="primary">Browse All Skills</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const totalHours = roadmap.reduce((sum, node) => sum + node.estimatedHours, 0);
  const totalTopics = roadmap.reduce((sum, node) => sum + node.topics.length, 0);
  const roadmapProjects = roadmap.flatMap((node) =>
    node.topics.flatMap((topic) =>
      topic.projectIdeas.map((project) => ({ ...project, topicId: topic.id, topicTitle: topic.title }))
    )
  );
  const bookMap = new Map<string, { book: (typeof roadmap)[number]['topics'][number]['books'][number]; topicId: string }>();
  roadmap.forEach((node) => node.topics.forEach((topic) => {
    topic.books.forEach((book) => {
      if (!bookMap.has(book.id)) bookMap.set(book.id, { book, topicId: topic.id });
    });
  }));
  const roadmapBooks = Array.from(bookMap.values()).slice(0, 3);

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20">
      <div className="section-container py-12 lg:py-16">
        <Link to="/explore" className="inline-flex items-center gap-2 text-charcoal-300 hover:text-electric-purple mb-8 transition-colors">
          <span className="w-4 h-4">←</span>
          Back to Explore
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card variant="gradient" padding="xl">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br" style={{ background: category.gradient }}>
                    <span className="text-4xl">{categoryIcons[category.id]}</span>
                  </div>
                  <div>
                    <Badge variant="purple" className="mb-2">{category.name}</Badge>
                    <div className="flex items-center gap-3 flex-wrap">
                      <DifficultyBadge difficulty={category.difficulty} />
                      <Badge variant="outline">{category.estimatedDuration}</Badge>
                    </div>
                  </div>
                </div>
              </div>

              <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-3">{category.name}</h1>
              <p className="text-charcoal-200 text-lg leading-relaxed mb-6">{category.description}</p>

              {!DETAILED_CATEGORIES.has(category.id) && (
                <div className="mb-6 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10">
                  <p className="text-amber-300 font-medium mb-1">Preview roadmap</p>
                  <p className="text-sm text-charcoal-200">This track has an introductory roadmap preview. Full lessons, resources, and projects are being expanded. The Python, Web Development, and AI/ML tracks are the most complete right now.</p>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-charcoal-500/30 rounded-xl">
                  <div className="text-2xl font-display font-bold text-gradient">{totalHours}h</div>
                  <div className="text-sm text-charcoal-300">Total Hours</div>
                </div>
                <div className="text-center p-4 bg-charcoal-500/30 rounded-xl">
                  <div className="text-2xl font-display font-bold text-gradient">{roadmap.length}</div>
                  <div className="text-sm text-charcoal-300">Stages</div>
                </div>
                <div className="text-center p-4 bg-charcoal-500/30 rounded-xl">
                  <div className="text-2xl font-display font-bold text-gradient">{totalTopics}</div>
                  <div className="text-sm text-charcoal-300">Topics</div>
                </div>
                <div className="text-center p-4 bg-charcoal-500/30 rounded-xl">
                  <div className="text-2xl font-display font-bold text-gradient">{category.skillsCovered.length}</div>
                  <div className="text-sm text-charcoal-300">Skills</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link to={`/roadmaps/${category.id}`}>
                  <Button size="lg" leftIcon={<BookOpen className="w-5 h-5" />} rightIcon={<span className="w-4 h-4">→</span>}>
                    Start Learning Roadmap
                  </Button>
                </Link>
              </div>
            </Card>

            <Card variant="glass" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="w-5 h-5 text-electric-purple">🎯</span>
                  What You'll Learn
                </CardTitle>
                <CardDescription>Key skills and concepts covered in this learning path</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {category.skillsCovered.map((skill, i) => (
                    <Badge key={i} variant="purple">{skill}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card variant="glass" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-400" />
                  Learning Outcomes
                </CardTitle>
                <CardDescription>What you'll be able to do after completing this path</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {category.learningOutcomes.map((outcome, i) => (
                    <li key={i} className="flex items-start gap-3 text-charcoal-200">
                      <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card variant="glass" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-amber-400" />
                  Prerequisites
                </CardTitle>
                <CardDescription>Recommended knowledge before starting</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {category.prerequisites.map((prereq, i) => (
                    <Badge key={i} variant="outline">{prereq}</Badge>
                  ))}
                </div>
                {category.prerequisites.length === 0 && (
                  <Badge variant="success">No prerequisites required</Badge>
                )}
              </CardContent>
            </Card>

            <Card variant="glass" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-electric-purple" />
                  Recommended Projects
                </CardTitle>
                <CardDescription>Real-world projects to build your portfolio</CardDescription>
              </CardHeader>
              <CardContent>
                {roadmapProjects.length > 0 ? (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {roadmapProjects.slice(0, 6).map((project) => (
                      <Link key={project.id} to={`/learn/${category.id}/${project.topicId}`} className="block">
                        <div className="h-full p-4 rounded-xl bg-charcoal-500/30 border border-white/10 hover:border-electric-purple/40 transition-colors">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <h3 className="font-medium text-white">{project.title}</h3>
                            <DifficultyBadge difficulty={project.difficulty} showIcon={false} />
                          </div>
                          <p className="text-sm text-charcoal-300 mb-2">{project.description}</p>
                          <p className="text-xs text-charcoal-400">{formatDuration(project.estimatedHours)} • From {project.topicTitle}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-charcoal-300">Project briefs are not available for this preview track yet. Explore the Python, Web Development, or AI/ML tracks for detailed projects.</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card variant="glass" padding="lg" className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-electric-purple" />
                  Roadmap Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {roadmap.map((node, i) => (
                    <div key={node.id} className="group">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-electric-purple/20 text-purple-200 text-xs font-medium flex items-center justify-center">
                            {i + 1}
                          </span>
                          <span className="font-medium text-white">{node.title}</span>
                        </div>
                        <Badge variant="outline" size="sm">{formatDuration(node.estimatedHours)}</Badge>
                      </div>
                      <p className="text-xs text-charcoal-300 mt-1">{node.topics.length} topics • {node.description}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-6 border-t border-white/10">
                  <Link to={`/roadmaps/${category.id}`} className="block text-center">
                    <Button variant="primary" fullWidth rightIcon={<span className="w-4 h-4">→</span>}>
                      View Interactive Roadmap
                    </Button>
                  </Link>
                </div>
              </CardContent            >
            </Card>

            <Card variant="glass" padding="lg" className="sticky top-24" style={{ top: '320px' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Book className="w-5 h-5 text-amber-400" />
                  Recommended Books
                </CardTitle>
              </CardHeader>
              <CardContent>
                {roadmapBooks.length > 0 ? (
                  <div className="space-y-3">
                    {roadmapBooks.map(({ book, topicId }) => (
                      <Link key={book.id} to={`/learn/${category.id}/${topicId}`} className="block">
                        <div className="flex items-start gap-3 p-3 bg-charcoal-500/30 rounded-xl group hover:bg-charcoal-500/50 transition-colors">
                          <div className="w-10 h-14 rounded flex-shrink-0" style={{ background: `linear-gradient(135deg, ${book.coverColor}, ${book.coverColor}dd)` }} />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-white truncate">{book.title}</p>
                            <p className="text-xs text-charcoal-300 truncate">{book.author}</p>
                            <p className="text-xs text-charcoal-400 mt-1">
                              {book.priceType === 'free' ? 'Free' : book.priceType === 'library' ? 'Library' : book.price ?? 'Paid'}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-charcoal-300">Book recommendations are not available for this preview track yet.</p>
                )}
                <div className="mt-4 text-center">
                  <Link to={`/roadmaps/${category.id}`}>
                    <Button variant="outline" fullWidth size="sm">
                      View Roadmap Details
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card variant="glass" padding="lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-sky-400" />
                  Prototype Scope
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-charcoal-300 leading-relaxed">
                  SkillBridge is a local-first learning prototype. Study groups, project showcases, mentor matching, accounts, and cloud sync are not included.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}