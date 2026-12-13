import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, Filter, ChevronRight } from 'lucide-react';
import { skillCategories, getSkillCategory } from '../data/skillCategories';
import { getRoadmap } from '../data/roadmaps';
import { Card } from '../components/ui/Card';
import { Badge, DifficultyBadge } from '../components/ui/Badge';
import { formatDuration } from '../utils/helpers';

const allProjects = skillCategories.flatMap(category => {
  const roadmap = getRoadmap(category.id);
  return roadmap.flatMap(node =>
    node.topics.flatMap((topic: any) =>
      (topic.projectIdeas || []).map((project: any) => ({
        ...project,
        skillId: category.id,
        skillName: category.name,
        skillGradient: category.gradient,
        topicId: topic.id,
        topicTitle: topic.title,
        nodeTitle: node.title,
      }))
    )
  );
});

const difficultyOrder: Record<string, number> = { beginner: 0, intermediate: 1, advanced: 2 };

export function ProjectsPage() {
  const [filterDifficulty, setFilterDifficulty] = React.useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [filterSkill, setFilterSkill] = React.useState<string>('all');
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredProjects = useMemo(() => {
    return allProjects.filter(project => {
      if (filterDifficulty !== 'all' && project.difficulty !== filterDifficulty) return false;
      if (filterSkill !== 'all' && project.skillId !== filterSkill) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!project.title.toLowerCase().includes(query) &&
            !project.description.toLowerCase().includes(query) &&
            !project.skillsRequired.some((s: string) => s.toLowerCase().includes(query))) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]);
  }, [filterDifficulty, filterSkill, searchQuery]);

  const skillsWithProjects = useMemo(() => {
    const skills = new Set(allProjects.map(p => p.skillId));
    return Array.from(skills).map(id => getSkillCategory(id)).filter(Boolean);
  }, []);

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20 pb-12">
      <div className="section-container">
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-white mb-2">Project Ideas</h1>
          <p className="text-charcoal-300">Real-world projects to build your portfolio and practice your skills.</p>
        </div>

        <Card variant="glass" padding="lg" className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal-300" />
              <input
                type="text"
                placeholder="Search projects..."
                aria-label="Search projects"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal-300" />
              <select
                aria-label="Filter by difficulty"
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value as typeof filterDifficulty)}
                className="input-field pl-10 pr-10 appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 20 20%27%3E%3Cpath stroke=%27%236b7280%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%271.5%27 d=%27M6 8l4 4 4-4%27/%3E%3C/svg%3E')] bg-right-3 bg-no-repeat"
              >
                <option value="all">All Difficulties</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal-300" />
              <select
                aria-label="Filter by skill"
                value={filterSkill}
                onChange={(e) => setFilterSkill(e.target.value)}
                className="input-field pl-10 pr-10 appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 20 20%27%3E%3Cpath stroke=%27%236b7280%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%271.5%27 d=%27M6 8l4 4 4-4%27/%3E%3C/svg%3E')] bg-right-3 bg-no-repeat"
              >
                <option value="all">All Skills</option>
                {skillsWithProjects.map(skill => (
                  <option key={skill!.id} value={skill!.id}>{skill!.name}</option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-between mb-6">
          <p className="text-charcoal-300">
            Showing <span className="text-white font-medium">{filteredProjects.length}</span> of {allProjects.length} projects
          </p>
        </div>

        {filteredProjects.length === 0 ? (
          <Card variant="glass" padding="xl" className="text-center">
            <Lightbulb className="w-12 h-12 text-charcoal-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No projects found</h2>
            <p className="text-charcoal-300">Try adjusting your filters or search query</p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <Link key={`${project.skillId}-${project.id}`} to={`/learn/${project.skillId}/${project.topicId}`}>
                <Card variant="glass" hover padding="lg" className="h-full group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: project.skillGradient }}>
                      <Lightbulb className="w-6 h-6 text-white" />
                    </div>
                    <DifficultyBadge difficulty={project.difficulty} showIcon={false} />
                  </div>
                  <h2 className="font-semibold text-white mb-2 group-hover:text-electric-purple transition-colors">{project.title}</h2>
                  <p className="text-charcoal-300 text-sm mb-4 line-clamp-2">{project.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.skillsRequired.slice(0, 3).map((skill: string, i: number) => (
                      <Badge key={i} variant="purple" size="sm">{skill}</Badge>
                    ))}
                    {project.skillsRequired.length > 3 && (
                      <Badge variant="outline" size="sm">+{project.skillsRequired.length - 3}</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-charcoal-400 border-t border-white/10 pt-4">
                    <span>{formatDuration(project.estimatedHours)}</span>
                    <span>{project.toolsRequired.length} {project.toolsRequired.length === 1 ? 'tool' : 'tools'}</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <Badge variant="outline" size="sm">{project.skillName}</Badge>
                    <div className="flex items-center gap-1 text-electric-purple font-medium text-sm group-hover:gap-2 transition-all">
                      View Topic
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  );
}