import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Target, Zap, Shield, Users, GraduationCap, ChevronRight, Brain, Code, Globe, BarChart3, Palette, Smartphone, Terminal, Cloud, Cpu, Gamepad2, Link2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { skillCategories } from '../data/skillCategories';
import { getRoadmap } from '../data/roadmaps';

const detailedTrackIds = ['python', 'web-dev', 'ai-ml'] as const;
const detailedTopics = detailedTrackIds.flatMap((skillId) =>
  getRoadmap(skillId).flatMap((node) => node.topics)
);
const detailedResources = detailedTopics.reduce((sum, topic) => sum + topic.resources.length, 0);
const detailedExercises = detailedTopics.reduce((sum, topic) => sum + topic.practiceExercises.length, 0);
const detailedProjects = detailedTopics.reduce((sum, topic) => sum + topic.projectIdeas.length, 0);
const pythonRoadmap = getRoadmap('python');
const pythonHours = pythonRoadmap.reduce((sum, node) => sum + node.estimatedHours, 0);
const pythonTopicCount = pythonRoadmap.reduce((sum, node) => sum + node.topics.length, 0);
const pythonProjectCount = pythonRoadmap.reduce(
  (sum, node) => sum + node.topics.reduce((topicSum, topic) => topicSum + topic.projectIdeas.length, 0),
  0
);

const features = [
  {
    icon: Target,
    title: 'Structured Roadmaps',
    description: 'Interactive, prerequisite-based learning paths with clear milestones, estimated effort, and visual progress tracking.',
  },
  {
    icon: BookOpen,
    title: 'Curated Learning Resources',
    description: 'Hand-picked documentation, courses, videos, and tutorials from established platforms, with free and paid options clearly labeled.',
  },
  {
    icon: GraduationCap,
    title: 'Expert Book Recommendations',
    description: 'Carefully selected books for every topic, from beginner-friendly introductions to advanced references. Includes free and library-accessible options.',
  },
  {
    icon: Zap,
    title: 'Real-World Projects',
    description: 'Build portfolio-worthy projects at every level. Step-by-step implementation guides with suggested extensions to go further.',
  },
  {
    icon: Shield,
    title: 'Progress Tracking',
    description: 'Visual progress tracking with streak counts, completed topics, and learning analytics. Your progress is saved locally on your device.',
  },
  {
    icon: Users,
    title: `${skillCategories.length} Skill Categories`,
    description: 'Python, Web Development, and AI/ML are detailed tracks. Nine additional categories are clearly labeled as roadmap previews.',
  },
];

const howItWorks = [
  {
    step: '01',
    title: 'Choose Your Interests',
    description: 'Tell us your interests, experience level, and learning goals so your workspace can surface relevant tracks.',
  },
  {
    step: '02',
    title: 'Get Your Roadmap',
    description: 'Open a visual roadmap with clear prerequisites, milestones, estimated hours, and unlock rules.',
  },
  {
    step: '03',
    title: 'Learn & Build',
    description: 'On detailed tracks, open curated resources, recommended books, practice exercises, and project briefs for each topic.',
  },
  {
    step: '04',
    title: 'Track & Prove',
    description: 'Mark topics complete and track learning hours, streaks, and saved resources locally in your browser.',
  },
];

const stats = [
  { value: String(skillCategories.length), label: 'Skill Categories' },
  { value: String(detailedTrackIds.length), label: 'Detailed Tracks' },
  { value: String(detailedTopics.length), label: 'Core Topics' },
  { value: String(detailedResources), label: 'Learning Resources' },
  { value: String(detailedExercises), label: 'Practice Exercises' },
  { value: String(detailedProjects), label: 'Project Ideas' },
];

const principles = [
  {
    icon: Target,
    title: 'Structure before speed',
    description: 'Roadmaps declare prerequisites up front, so it is clear which stage unlocks next instead of guessing what to study.',
  },
  {
    icon: BookOpen,
    title: 'Sources clearly labeled',
    description: 'External resources open the original documentation or course, with free, freemium, and paid access marked where the data provides it.',
  },
  {
    icon: Shield,
    title: 'Progress you control',
    description: 'There is no account or backend. Your profile, progress, and saved items live in this browser and can be exported or cleared.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-obsidian-500">
      <section className="relative pt-32 pb-24 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-electric-purple/10 via-transparent to-transparent" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-electric-purple/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-electric-violet/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />

        <div className="section-container relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-purple/10 border border-electric-purple/20 text-purple-200 text-sm font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-electric-purple animate-pulse" />
              Built for learners who want clarity, not chaos
            </div>
            <h1 className="font-display text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Your interests.<br />
              <span className="text-gradient">Your skills.</span><br />
              Your future.
            </h1>
            <p className="text-lg lg:text-xl text-charcoal-200 mb-10 max-w-2xl mx-auto leading-relaxed">
              Explore technology tracks, follow prerequisite-based roadmaps, learn from curated resources, and track your progress in one local-first workspace.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <Link to="/roadmaps">
                <Button size="lg" leftIcon={<BookOpen className="w-5 h-5" />} rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Build My Roadmap
                </Button>
              </Link>
              <Link to="/explore">
                <Button variant="secondary" size="lg">
                  Explore Skills
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-charcoal-300 mb-14">
              <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Curated resources</span>
              <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-electric-purple" />Visual roadmaps</span>
              <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-sky-400" />Progress tracking</span>
              <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" />Local-first, no account</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 max-w-4xl mx-auto">
              {stats.map((stat, i) => (
                <div key={i} className="text-center p-4 rounded-2xl bg-white/[0.03] border border-white/5 backdrop-blur-sm">
                  <div className="text-2xl lg:text-3xl font-display font-bold text-gradient mb-1">
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-charcoal-300">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32 border-y border-white/10">
        <div className="section-container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
              How SkillBridge Works
            </h2>
            <p className="text-charcoal-300 text-lg">
              Four steps to explore a track, follow its roadmap, and track what you complete.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((step, i) => (
              <Card key={i} variant="glass" hover padding="lg" className="relative">
                <div className="absolute -top-3 -right-3 text-6xl font-display font-bold text-electric-purple/10">
                  {step.step}
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-electric-purple/20 flex items-center justify-center">
                    <span className="text-2xl font-display font-bold text-electric-purple">{step.step}</span>
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-charcoal-300">{step.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32">
        <div className="section-container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
              Explore Skill Categories
            </h2>
            <p className="text-charcoal-300 text-lg">
              Three tracks include detailed topics, resources, books, exercises, and projects. The other nine categories are clearly marked roadmap previews.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {skillCategories.map((category) => (
              <Link key={category.id} to={`/explore/${category.id}`}>
                <Card variant="glass" hover padding="lg" className="group h-full">
                                    <div className="w-14 h-14 rounded-xl mb-4 flex items-center justify-center text-white group-hover:scale-105 transition-transform duration-300"
                    style={{ background: category.gradient }}>
                    <CategoryIcon icon={category.icon} />
                  </div>
                  <h3 className="font-semibold text-white mb-2 group-hover:text-electric-purple transition-colors">{category.name}</h3>
                  <p className="text-charcoal-300 text-sm mb-4 line-clamp-2">{category.shortDescription}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <DifficultyBadge difficulty={category.difficulty} showIcon={false} />
                    <Badge variant="outline" size="sm">{category.estimatedDuration}</Badge>
                    {!['python','web-dev','ai-ml'].includes(category.id) && <Badge variant="warning" size="sm">Preview</Badge>}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-sm text-charcoal-400">
                    <span>{category.skillsCovered.length} skills</span>
                    <ChevronRight className="w-4 h-4 group-hover:text-electric-purple transition-colors" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link to="/explore">
              <Button variant="secondary" rightIcon={<ArrowRight className="w-5 h-5" />}>
                View All Skills
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32 border-y border-white/10">
        <div className="section-container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
              Platform Features
            </h2>
            <p className="text-charcoal-300 text-lg">
              The tools this prototype actually provides for exploring, learning, and tracking progress.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Card key={i} variant="glass" hover padding="lg">
                <div className="w-12 h-12 rounded-xl bg-electric-purple/20 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-electric-purple" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-charcoal-300">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32">
        <div className="section-container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
              Example: Python Learning Roadmap
            </h2>
            <p className="text-charcoal-300 text-lg">
              The actual Python track, including every stage, topic count, and estimated effort.
            </p>
          </div>

          <Card variant="gradient" padding="lg">
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <Badge variant="purple" className="mb-2">Beginner to Advanced</Badge>
                  <h3 className="text-2xl font-bold text-white">Python Programming Roadmap</h3>
                  <p className="text-charcoal-300 mt-1">
                    {pythonHours} hours • {pythonRoadmap.length} stages • {pythonTopicCount} topics • {pythonProjectCount} projects
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-3xl font-display font-bold text-gradient">{pythonHours}h</div>
                  <p className="text-sm text-charcoal-300">estimated effort</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pythonRoadmap.map((node) => (
                  <Card key={node.id} variant="glass" padding="md" className="relative">
                    <Badge variant="outline" className="mb-3">{node.stage}</Badge>
                    <h4 className="font-semibold text-white mb-1">{node.title}</h4>
                    <p className="text-charcoal-300 text-sm mb-3">
                      {node.topics.length} {node.topics.length === 1 ? 'topic' : 'topics'} • {node.estimatedHours}h
                    </p>
                    <DifficultyBadge difficulty={node.difficulty} showIcon={false} />
                  </Card>
                ))}
              </div>

              <div className="pt-4 border-t border-white/10">
                <Link to="/roadmaps/python">
                  <Button variant="primary" rightIcon={<ArrowRight className="w-5 h-5" />}>
                    View Full Roadmap
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="py-24 lg:py-32 border-y border-white/10">
        <div className="section-container">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
              A Clearer Learning Workflow
            </h2>
            <p className="text-charcoal-300 text-lg">
              This is a focused prototype. These are the design principles behind it, not user testimonials.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {principles.map((principle, i) => (
              <Card key={i} variant="glass" hover padding="lg">
                <div className="w-12 h-12 rounded-xl bg-electric-purple/20 flex items-center justify-center mb-4">
                  <principle.icon className="w-6 h-6 text-electric-purple" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{principle.title}</h3>
                <p className="text-charcoal-200 leading-relaxed">{principle.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-electric-purple/10 via-transparent to-transparent" />
        <div className="section-container relative">
          <Card variant="gradient" padding="xl" className="text-center max-w-3xl mx-auto">
            <h2 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
              Ready to Start Your Learning Journey?
            </h2>
            <p className="text-charcoal-200 text-lg mb-8">
              Pick a detailed track or browse the full catalog. No account is required, and your progress stays in this browser.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/roadmaps">
                <Button size="lg" leftIcon={<BookOpen className="w-5 h-5" />} rightIcon={<ArrowRight className="w-5 h-5" />}>
                  Build My Roadmap
                </Button>
              </Link>
              <Link to="/explore">
                <Button variant="outline" size="lg">
                  Browse Skills First
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-charcoal-400 text-sm">
              Free prototype • No account required • Data stays on your device • Internet needed for external resources
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}


function CategoryIcon({ icon }: { icon: string }) {
  const icons: Record<string, React.ReactNode> = {
    Brain: <Brain className="w-6 h-6" />,
    Code: <Code className="w-6 h-6" />,
    Globe: <Globe className="w-6 h-6" />,
    Shield: <Shield className="w-6 h-6" />,
    BarChart3: <BarChart3 className="w-6 h-6" />,
    Palette: <Palette className="w-6 h-6" />,
    Smartphone: <Smartphone className="w-6 h-6" />,
    Terminal: <Terminal className="w-6 h-6" />,
    Cloud: <Cloud className="w-6 h-6" />,
    Cpu: <Cpu className="w-6 h-6" />,
    Gamepad2: <Gamepad2 className="w-6 h-6" />,
    Link2: <Link2 className="w-6 h-6" />,
  };
  return <>{icons[icon] || <BookOpen className="w-6 h-6" />}</>;
}
