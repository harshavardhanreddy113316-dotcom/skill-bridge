import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, BookOpen, User, ChevronDown, Sparkles } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { Button } from '../ui/Button';
import { useApp } from '../../context/AppContext';

const navigation = [
  { name: 'Explore', href: '/explore' },
  { name: 'My Roadmaps', href: '/roadmaps' },
  { name: 'Projects', href: '/projects' },
  { name: 'My Learning', href: '/learning' },
];

export function Header() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { state } = useApp();

  const isActive = (href: string) => location.pathname === href || (href !== '/' && location.pathname.startsWith(href + '/'));

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-obsidian-500/75 backdrop-blur-2xl">
      <nav className="section-container" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-8 min-w-0">
            <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="SkillBridge Home">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-electric-purple to-electric-violet flex items-center justify-center shadow-lg shadow-electric-purple/25">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-white tracking-tight">
                SkillBridge
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                    isActive(item.href)
                      ? 'bg-white/10 text-white'
                      : 'text-charcoal-200 hover:text-white hover:bg-white/5'
                  )}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {state.userProfile ? (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  rightIcon={<ChevronDown className="w-4 h-4" />}
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                  className="!px-2 sm:!px-3"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-electric-purple to-electric-violet flex items-center justify-center ring-2 ring-white/10">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <span className="hidden sm:block max-w-[140px] truncate">
                    {state.userProfile.experienceLevel.charAt(0).toUpperCase() + state.userProfile.experienceLevel.slice(1)} learner
                  </span>
                </Button>

                {userMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} aria-hidden="true" />
                    <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/10 bg-charcoal-500/95 backdrop-blur-2xl shadow-2xl shadow-black/40 py-2 z-20 animate-slide-down">
                      <div className="px-4 py-3 border-b border-white/10">
                        <p className="text-sm font-medium text-white">Your learning space</p>
                        <p className="text-xs text-charcoal-300 mt-0.5 capitalize">{state.userProfile.experienceLevel} · {state.userProfile.timeCommitment}</p>
                      </div>
                      <Link to="/learning" className="flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal-200 hover:text-white hover:bg-white/5" onClick={() => setUserMenuOpen(false)}>
                        <BookOpen className="w-4 h-4" /> My Learning
                      </Link>
                      <Link to="/saved" className="flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal-200 hover:text-white hover:bg-white/5" onClick={() => setUserMenuOpen(false)}>
                        <Sparkles className="w-4 h-4" /> Saved Resources
                      </Link>
                      <Link to="/settings" className="flex items-center gap-3 px-4 py-2.5 text-sm text-charcoal-200 hover:text-white hover:bg-white/5" onClick={() => setUserMenuOpen(false)}>
                        <User className="w-4 h-4" /> Settings
                      </Link>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/explore">
                  <Button variant="ghost" size="sm">Explore</Button>
                </Link>
                <Link to="/roadmaps">
                  <Button variant="primary" size="sm">Start Learning</Button>
                </Link>
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="md:hidden !px-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-white/10 bg-obsidian-500/95 backdrop-blur-2xl animate-slide-down">
          <div className="section-container py-4 space-y-1">
            {[...navigation, { name: 'Saved Resources', href: '/saved' }, { name: 'Settings', href: '/settings' }].map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  'block px-3 py-2.5 rounded-xl text-base font-medium transition-all',
                  isActive(item.href)
                    ? 'bg-white/10 text-white'
                    : 'text-charcoal-200 hover:text-white hover:bg-white/5'
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            {!state.userProfile && (
              <div className="pt-4 mt-2 border-t border-white/10 flex flex-col gap-2">
                <Link to="/explore" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="secondary" fullWidth>Explore Skills</Button>
                </Link>
                <Link to="/roadmaps" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" fullWidth>Start Learning</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
