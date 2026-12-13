import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookOpen, Book, ExternalLink, Trash2, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSkillCategory } from '../data/skillCategories';
import { getRoadmap } from '../data/roadmaps';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge, ResourceTypeBadge, DifficultyBadge } from '../components/ui/Badge';
import { formatRelativeTime } from '../utils/helpers';

export function SavedPage() {
  const { state, actions } = useApp();
  const [activeTab, setActiveTab] = React.useState<'resources' | 'books'>('resources');
  const [filterSkill, setFilterSkill] = React.useState<string>('all');

  const savedResourcesWithDetails = useMemo(() => {
    return state.savedResources.map(saved => {
      let resource: any = null;
      let topic: any = null;
      let node: any = null;

      for (const roadmapNode of getRoadmap(saved.skillId)) {
        const foundTopic = roadmapNode.topics.find((t: any) => t.id === saved.topicId);
        if (foundTopic) {
          topic = foundTopic;
          node = roadmapNode;
          resource = topic.resources.find((r: any) => r.id === saved.resourceId);
          break;
        }
      }

      return { saved, resource, topic, node, skill: getSkillCategory(saved.skillId) };
    }).filter(item => item.resource);
  }, [state.savedResources]);

  const savedBooksWithDetails = useMemo(() => {
    return state.savedBooks.map(saved => {
      let book: any = null;
      let topic: any = null;

      for (const roadmapNode of getRoadmap(saved.skillId)) {
        const foundTopic = roadmapNode.topics.find((t: any) => t.id === saved.topicId);
        if (foundTopic) {
          topic = foundTopic;
          book = topic.books.find((b: any) => b.id === saved.bookId);
          break;
        }
      }

      return { saved, book, topic, skill: getSkillCategory(saved.skillId) };
    }).filter(item => item.book);
  }, [state.savedBooks]);

  const filteredResources = savedResourcesWithDetails.filter(item => 
    filterSkill === 'all' || item.skill?.id === filterSkill
  );

  const filteredBooks = savedBooksWithDetails.filter(item => 
    filterSkill === 'all' || item.skill?.id === filterSkill
  );

  const skillsWithSaved = useMemo(() => {
    const skills = new Set([
      ...savedResourcesWithDetails.map(item => item.skill?.id).filter(Boolean),
      ...savedBooksWithDetails.map(item => item.skill?.id).filter(Boolean),
    ]);
    return Array.from(skills).map(id => getSkillCategory(id!)).filter(Boolean);
  }, [savedResourcesWithDetails, savedBooksWithDetails]);

  return (
    <div className="min-h-screen bg-obsidian-500 pt-20 pb-12">
      <div className="section-container">
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-white mb-2">Saved Resources</h1>
          <p className="text-charcoal-300">Your bookmarked learning resources and books.</p>
        </div>

        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === 'resources' ? 'primary' : 'secondary'}
            onClick={() => setActiveTab('resources')}
            leftIcon={<BookOpen className="w-4 h-4" />}
          >
            Resources ({savedResourcesWithDetails.length})
          </Button>
          <Button
            variant={activeTab === 'books' ? 'primary' : 'secondary'}
            onClick={() => setActiveTab('books')}
            leftIcon={<Book className="w-4 h-4" />}
          >
            Books ({savedBooksWithDetails.length})
          </Button>
        </div>

        {skillsWithSaved.length > 0 && (
          <div className="relative mb-6">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal-300" />
            <select
              aria-label="Filter saved items by skill"
              value={filterSkill}
              onChange={(e) => setFilterSkill(e.target.value)}
              className="input-field pl-10 pr-10 appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 20 20%27%3E%3Cpath stroke=%27%236b7280%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%271.5%27 d=%27M6 8l4 4 4-4%27/%3E%3C/svg%3E')] bg-right-3 bg-no-repeat w-auto"
            >
              <option value="all">All Skills</option>
              {skillsWithSaved.map(skill => (
                <option key={skill!.id} value={skill!.id}>{skill!.name}</option>
              ))}
            </select>
          </div>
        )}

        {activeTab === 'resources' ? (
          filteredResources.length === 0 ? (
            <Card variant="glass" padding="xl" className="text-center">
              <Bookmark className="w-12 h-12 text-charcoal-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">No saved resources</h2>
              <p className="text-charcoal-300 mb-6">Save resources from topic pages to see them here.</p>
              <Link to="/explore">
                <Button variant="primary" leftIcon={<BookOpen className="w-4 h-4" />}>
                  Explore Skills
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredResources.map(({ saved, resource, skill }) => (
                <Card key={saved.id} variant="glass" padding="lg">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-electric-purple/20">
                      <span className="text-xl">{resource.type === 'video' ? '📺' : resource.type === 'course' ? '🎓' : resource.type === 'documentation' ? '📚' : '📄'}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="font-semibold text-white truncate">{resource.name}</h2>
                        <ResourceTypeBadge type={resource.type} isFree={resource.isFree} isFreemium={resource.isFreemium} />
                        {skill && <Badge variant="purple" size="sm">{skill.name}</Badge>}
                      </div>
                      <p className="text-charcoal-300 mb-3">{resource.description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="text-charcoal-300">{resource.platform}</span>
                        {resource.duration && <span className="text-charcoal-400">{resource.duration}</span>}
                        <span className="text-charcoal-400">Saved {formatRelativeTime(saved.savedAt)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-charcoal-500/50 text-charcoal-300 hover:text-white hover:bg-electric-purple/20 transition-colors"
                        aria-label={`Open ${resource.name}`}
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <Link
                        to={`/learn/${saved.skillId}/${saved.topicId}`}
                        className="p-2 rounded-lg bg-charcoal-500/50 text-charcoal-300 hover:text-white hover:bg-electric-purple/20 transition-colors"
                        aria-label={`View topic for ${resource.name}`}
                      >
                        <BookOpen className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => actions.unsaveResource(saved.id)}
                        className="p-2 rounded-lg bg-charcoal-500/50 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                        aria-label="Remove saved resource"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : (
          filteredBooks.length === 0 ? (
            <Card variant="glass" padding="xl" className="text-center">
              <Book className="w-12 h-12 text-charcoal-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">No saved books</h2>
              <p className="text-charcoal-300 mb-6">Save books from topic pages to see them here.</p>
              <Link to="/explore">
                <Button variant="primary" leftIcon={<BookOpen className="w-4 h-4" />}>
                  Explore Skills
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredBooks.map(({ saved, book, skill }) => (
                <Card key={saved.id} variant="glass" padding="lg">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-28 rounded-xl flex-shrink-0" style={{ background: `linear-gradient(135deg, ${book.coverColor}, ${book.coverColor}dd)` }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="font-semibold text-white truncate">{book.title}</h2>
                        <Badge variant={book.priceType === 'free' ? 'success' : book.priceType === 'library' ? 'info' : 'outline'} size="sm">
                          {book.priceType === 'free' ? 'Free' : book.priceType === 'library' ? 'Library' : 'Paid'}
                        </Badge>
                        <DifficultyBadge difficulty={book.difficulty} showIcon={false} />
                        {skill && <Badge variant="purple" size="sm">{skill.name}</Badge>}
                      </div>
                      <p className="text-charcoal-300 mb-2">{book.description}</p>
                      <p className="text-xs text-charcoal-400 mb-3">by {book.author}</p>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {book.conceptsCovered.slice(0, 4).map((concept: string, i: number) => (
                          <Badge key={i} variant="outline" size="sm">{concept}</Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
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
                        <Link
                          to={`/learn/${saved.skillId}/${saved.topicId}`}
                          className="p-2 rounded-lg bg-charcoal-500/50 text-charcoal-300 hover:text-white hover:bg-electric-purple/20 transition-colors"
                          aria-label={`View topic for ${book.title}`}
                        >
                          <BookOpen className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => actions.unsaveBook(saved.id)}
                          className="p-2 rounded-lg bg-charcoal-500/50 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                          aria-label="Remove saved book"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}