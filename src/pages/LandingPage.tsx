import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Target, Zap, Shield, Users, GraduationCap, CheckCircle, ChevronRight, Brain, Code, Globe, BarChart3, Palette, Smartphone, Terminal, Cloud, Cpu, Gamepad2, Link2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, DifficultyBadge, StatusBadge } from '../components/ui/Badge';
import { Progress, CircularProgress } from '../components/ui/Progress';
import { skillCategories } from '../data/skillCategories';
import { cn } from '../utils/helpers';

const features = [
  {
    icon: Target,
    title: 'Personalized Roadmaps',
    description: 'AI-generated learning paths tailored to your interests, experience level, and goals. Every roadmap is unique to you.',
  },
  {
    icon: BookOpen,
    title: 'Curated Free Resources',
    description: 'Hand-picked free courses, documentation, videos, and interactive tutorials from the best platforms. No paid content disguised as free.',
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
    title: '12+ Skill Categories',
    description: 'From AI/ML and Web Development to Cybersecurity, Game Dev, and Blockchain. Explore any technology path that interests you.',
  },
];

const howItWorks = [
  {
    step: '01',
    title: 'Discover Your Path',
    description: 'Tell us your interests, experience level, and learning goals. We\'ll match you with the perfect skills to learn.',
  },
  {
    step: '02',
    title: 'Get Your Roadmap',
    description: 'Receive a visual, interactive learning roadmap with clear milestones, dependencies, and estimated timelines.',
  },
  {
    step: '03',
    title: 'Learn & Build',
    description: 'Access curated free resources, recommended books, and practice exercises for every topic. Build real projects along the way.',
  },
  {
    step: '04',
    title: 'Track & Prove',
    description: 'Mark topics complete, track your progress, and build a portfolio of projects that demonstrate your skills to employers.',
  },
];

const stats = [
  { value: '12+', label: 'Skill Categories' },
  { value: '200+', label: 'Learning Topics' },
  { value: '500+', label: 'Free Resources' },
  { value: '100+', label: 'Book Recommendations' },
  { value: '50+', label: 'Project Ideas' },
  { value: '100%', label: 'Free to Use' },
];

const testimonials = [
  {
    quote: 'SkillBridge gave me the structure I needed to finally learn web development properly. The roadmap visualization made it clear what to learn next.',
    author: 'Sarah Chen',
    role: 'Frontend Developer',
    initials: 'SC',
  },
  {
    quote: 'The book recommendations alone are worth it. I discovered "Designing Data-Intensive Applications" through SkillBridge and it changed how I think about backend engineering.',
    author: 'Marcus Johnson',
    role: 'Backend Engineer',
    initials: 'MJ',
  },
  {
    quote: 'As someone switching careers into AI, the personalized roadmap saved me months of figuring out what to learn. The free resources are high quality.',
    author: 'Priya Sharma',
    role: 'ML Engineer',
    initials: 'PS',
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
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-electric-purple/10 border border-electric-purple/20 text-electric-purple text-sm font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-electric-purple animate-pulse" />
              Built for learners who want clarity, not chaos
            </div>
            <h1 className="font-display text-5xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Your interests.<br />
              <span className="text-gradient">Your skills.</span><br />
              Your future.
            </h1>
            <p className="text-lg lg:text-xl text-charcoal-200 mb-10 max-w-2xl mx-auto leading-relaxed">
              Discover the right tech skill, follow a clear roadmap, learn from curated free resources, and build real projects — all in one beautiful workspace.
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
              <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Curated free resources</span>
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
              Four simple steps to go from curious to capable in any technology skill.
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
              Choose from 12+ technology domains. Each category includes a complete curriculum, free resources, book recommendations, and project ideas.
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
              Everything you need to go from zero to job-ready in technology.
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
              See how a complete learning path looks — from basics to building real applications.
            </p>
          </div>

          <Card variant="gradient" padding="lg">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Badge variant="purple" className="mb-2">Beginner to Advanced</Badge>
                  <h3 className="text-2xl font-bold text-white">Python Programming Roadmap</h3>
                  <p className="text-charcoal-300 mt-1">~180 hours • 8 stages • 25+ topics • 15+ projects</p>
                </div>
                <CircularProgress value={23} size={100} strokeWidth={8} variant="purple" />
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { title: 'Foundations', topics: 3, hours: 15, status: 'completed' as const },
                  { title: 'Data Structures', topics: 4, hours: 20, status: 'completed' as const },
                  { title: 'OOP', topics: 3, hours: 18, status: 'in-progress' as const },
                  { title: 'Advanced Python', topics: 4, hours: 20, status: 'locked' as const },
                  { title: 'Testing', topics: 3, hours: 15, status: 'locked' as const },
                  { title: 'Web Dev', topics: 5, hours: 25, status: 'locked' as const },
                  { title: 'Data Science', topics: 4, hours: 30, status: 'locked' as const },
                  { title: 'Automation', topics: 3, hours: 20, status: 'locked' as const },
                ].map((stage, i) => (
                  <Card key={i} variant="glass" padding="md" className="relative">
                    <StatusBadge status={stage.status} className="mb-3" />
                    <h4 className="font-semibold text-white mb-1">{stage.title}</h4>
                    <p className="text-charcoal-300 text-sm mb-2">{stage.topics} topics • {stage.hours}h</p>
                    <Progress value={stage.status === 'completed' ? 100 : stage.status === 'in-progress' ? 45 : 0} size="sm" variant="purple" />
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
              What Learners Say
            </h2>
            <p className="text-charcoal-300 text-lg">
              Real feedback from developers who used SkillBridge to level up their skills.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <Card key={i} variant="glass" hover padding="lg">
                <div className="flex items-center gap-1 mb-4 text-amber-400" aria-label="5 out of 5 stars">
                  {[...Array(5)].map((_, j) => (
                    <svg key={j} className="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M10 15.27 16.18 19l-1.64-7.03L20 7.24l-7.19-.61L10 0 7.19 6.63 0 7.24l5.46 4.73L3.82 19z"/></svg>
                  ))}
                </div>
                <p className="text-charcoal-200 mb-6 leading-relaxed">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric-purple to-electric-violet flex items-center justify-center font-semibold">
                    {testimonial.initials}
                  </div>
                  <div>
                    <p className="font-medium text-white">{testimonial.author}</p>
                    <p className="text-sm text-charcoal-300">{testimonial.role}</p>
                  </div>
                </div>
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
              Join thousands of learners building their future with SkillBridge. No credit card, no commitments, just pure learning.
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
              100% free • No account required • Data stays on your device • Works offline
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
