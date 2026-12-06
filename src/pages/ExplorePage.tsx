import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, X, ChevronDown, BookOpen, Target, Clock, Users, Brain, Code, Globe, Shield, BarChart3, Palette, Smartphone, Terminal, Cloud, Cpu, Gamepad2, Link2 } from 'lucide-react';
import { skillCategories, getSkillCategoriesByDifficulty } from '../data/skillCategories';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { cn } from '../utils/helpers';

const difficultyOptions = [
  { value: 'all', label: 'All Levels' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const categoryIcons: Record<string, React.ReactNode> = {
  'ai-ml': <Brain className="w-5 h-5" />,
  'python': <Code className="w-5 h-5" />,
  'web-dev': <Globe className="w-5 h-5" />,
  'cybersecurity': <Shield className="w-5 h-5" />,
  'data-science': <BarChart3 className="w-5 h-5" />,
  'ui-ux': <Palette className="w-5 h-5" />,
  'mobile-dev': <Smartphone className="w-5 h-5" />,
  'linux-os': <Terminal className="w-5 h-5" />,
  'cloud-devops': <Cloud className="w-5 h-5" />,
  'electronics-iot': <Cpu className="w-5 h-5" />,
  'game-dev': <Gamepad2 className="w-5 h-5" />,
  'blockchain-web3': <Link2 className="w-5 h-5" />,
};

export function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredCategories = useMemo(() => {
    let categories = skillCategories;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      categories = categories.filter(
        (cat) =>
          cat.name.toLowerCase().includes(query) ||
          cat.shortDescription.toLowerCase().includes(query) ||
          cat.skillsCovered.some((skill) => skill.toLowerCase().includes(query))
      );
    }

    if (selectedDifficulty !== 'all') {
      categories = categories.filter((cat) => cat.difficulty === selectedDifficulty);
    }

    return categories;
  }, [searchQuery, selectedDifficulty]);

  const hasActiveFilters = searchQuery || selectedDifficulty !== 'all';

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20">
      <div className="section-container py-12 lg:py-16">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl mb-10">
            <p className="text-sm font-medium text-electric-purple mb-3 tracking-wide uppercase">Skill library</p>
            <h1 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
              Explore skills. <span className="text-gradient">Build your path.</span>
            </h1>
            <p className="text-charcoal-300 text-lg max-w-2xl">
              Pick a domain, follow a structured roadmap, and learn with curated free resources, books, and real projects.
            </p>
          </div>

          <Card variant="glass" padding="lg" className="mb-8">
            <div className="flex flex-col lg:flex-row gap-4 items-stretch">
              <div className="flex-1">
                <Input
                  placeholder="Search skills, topics, or technologies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={<Search className="w-5 h-5" />}
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal-300" />
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value as typeof selectedDifficulty)}
                  className="input-field pl-10 pr-10 appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 20 20%27%3E%3Cpath stroke=%27%236b7280%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%271.5%27 d=%27M6 8l4 4 4-4%27/%3E%3C/svg%3E')] bg-right-3 bg-no-repeat"
                >
                  {difficultyOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={() => { setSearchQuery(''); setSelectedDifficulty('all'); }}>
                  <X className="w-4 h-4 mr-1" />
                  Clear Filters
                </Button>
              )}
            </div>
          </Card>

          <div className="flex items-center justify-between mb-6">
            <p className="text-charcoal-300">
              Showing <span className="text-white font-medium">{filteredCategories.length}</span> of {skillCategories.length} skills
            </p>
          </div>

          {filteredCategories.length === 0 ? (
            <Card variant="glass" padding="xl" className="text-center">
              <Search className="w-12 h-12 text-charcoal-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No skills found</h3>
              <p className="text-charcoal-300">Try adjusting your search or filters</p>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCategories.map((category) => (
                <Link key={category.id} to={`/explore/${category.id}`}>
                  <Card variant="glass" hover padding="lg" className="h-full group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-14 h-14 rounded-xl flex items-center justify-center text-white shadow-lg shadow-black/20 group-hover:scale-105 transition-transform duration-300"
                        style={{ background: category.gradient }}>
                        {categoryIcons[category.id]}
                      </div>
                      <div className="flex items-center gap-2">
                        {!['python','web-dev','ai-ml'].includes(category.id) && <Badge variant="warning" size="sm">Preview</Badge>}
                        <DifficultyBadge difficulty={category.difficulty} showIcon={false} />
                      </div>
                    </div>
                    <h3 className="font-semibold text-white mb-2 group-hover:text-electric-purple transition-colors">{category.name}</h3>
                    <p className="text-charcoal-300 text-sm mb-4 line-clamp-2">{category.shortDescription}</p>
                    <div className="flex items-center gap-2 flex-wrap mb-4">
                      {category.skillsCovered.slice(0, 3).map((skill, i) => (
                        <Badge key={i} variant="outline" size="sm">{skill}</Badge>
                      ))}
                      {category.skillsCovered.length > 3 && (
                        <Badge variant="outline" size="sm">+{category.skillsCovered.length - 3} more</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-charcoal-400 border-t border-white/10 pt-4">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        <span>{category.estimatedDuration}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4" />
                        <span>{category.skillsCovered.length} skills</span>
                      </div>
                    </div>
                    <div className="mt-4 text-sm text-electric-purple font-medium flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                      View roadmap
                      <span aria-hidden="true">→</span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}