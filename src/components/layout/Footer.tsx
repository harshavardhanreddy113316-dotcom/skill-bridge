import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Heart, Zap, Shield } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

const footerLinks = {
  product: [
    { name: 'Explore Skills', href: '/explore' },
    { name: 'My Roadmaps', href: '/roadmaps' },
    { name: 'Projects', href: '/projects' },
    { name: 'My Learning', href: '/learning' },
    { name: 'Saved Resources', href: '/saved' },
  ],
  tracks: [
    { name: 'Python', href: '/explore/python' },
    { name: 'Web Development', href: '/explore/web-dev' },
    { name: 'AI & Machine Learning', href: '/explore/ai-ml' },
    { name: 'Cybersecurity', href: '/explore/cybersecurity' },
  ],
  start: [
    { name: 'Build a Roadmap', href: '/roadmaps' },
    { name: 'Browse All Skills', href: '/explore' },
    { name: 'Settings', href: '/settings' },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-charcoal-500/30">
      <div className="section-container py-16 lg:py-24">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
          <div className="col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6" aria-label="SkillBridge Home">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric-purple to-electric-violet flex items-center justify-center shadow-lg shadow-electric-purple/20">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="font-display font-bold text-2xl text-white">SkillBridge</span>
            </Link>
            <p className="text-charcoal-300 text-base leading-relaxed mb-6 max-w-sm">
              Learn it. Build it. Prove it. A polished learning companion for mastering tech skills through structured roadmaps, curated resources, and real projects.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm">
              <Shield className="w-4 h-4" />
              <span>Your progress stays on your device</span>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Product</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.product.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="inline-flex min-h-6 items-center text-charcoal-300 hover:text-electric-purple transition-colors text-sm">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Popular Tracks</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.tracks.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="inline-flex min-h-6 items-center text-charcoal-300 hover:text-electric-purple transition-colors text-sm">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Get Started</h3>
            <ul className="space-y-3" role="list">
              {footerLinks.start.map((link) => (
                <li key={link.name}>
                  <Link to={link.href} className="inline-flex min-h-6 items-center text-charcoal-300 hover:text-electric-purple transition-colors text-sm">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-charcoal-400 text-sm">
              Â© {CURRENT_YEAR} SkillBridge. Built with{' '}
              <Heart className="inline w-4 h-4 text-red-500" aria-hidden="true" />
              {' '}for learners everywhere.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-charcoal-400">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Your data stays local</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>No API keys required</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-electric-purple" />
                <span>Curated external resources</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
