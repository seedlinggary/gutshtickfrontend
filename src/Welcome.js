import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sun, Home as HomeIcon, Briefcase, Store, Newspaper, BookOpen,
  MessageCircleHeart, Sparkles, Send, ArrowRight, Check,
} from 'lucide-react';
import { listAllSites } from './siteMode';
import { crossSiteNavigate } from './CrossSiteLink';

// One entry per site this family actually runs, in the order the welcome
// page tells the story -- the daily board first (this site, no cross-site
// hop needed), then the two sites the mission page (gut_next_level_agent.md)
// names as the lead reason people come: a home, then a living. `id` must
// match a siteMode.js SITES id (or 'main') so WELCOME_SITES.find(...) below
// can pull the already-resolved, environment-correct `url` from
// listAllSites() instead of this file guessing at a hostname itself.
const WELCOME_SITES = [
  {
    id: 'main',
    icon: Sun,
    name: 'Gut Shtick',
    tagline: 'The daily board',
    description: "Where it all starts: a fresh board every morning, community chatter, a library of games, and everything else that doesn't fit in a box below.",
  },
  {
    id: 'estates',
    icon: HomeIcon,
    name: 'Gut Estates',
    tagline: 'A place to live',
    description: 'Every home for rent or for sale across the community, in one searchable place.',
  },
  {
    id: 'money',
    icon: Briefcase,
    name: 'Gut Money',
    tagline: 'A way to earn',
    description: 'Real jobs from across the community, in Israel and the US, in one place.',
  },
  {
    id: 'business',
    icon: Store,
    name: 'Gut Community',
    tagline: 'Who to call',
    description: "A directory of local businesses, built by the community, for the community -- claim your own listing and let your neighbors find you.",
  },
  {
    id: 'news',
    icon: Newspaper,
    name: 'GutKol',
    tagline: "What's happening",
    description: 'Community news and articles, plus a live ticker, so you hear about it here before it reaches you secondhand.',
  },
  {
    id: 'torah',
    icon: BookOpen,
    name: 'Gut Torah',
    tagline: 'A moment to learn',
    description: "The newest member of the family -- a home for daily Torah thought and learning, just getting started and growing from here.",
  },
];

const HOW_IT_WORKS = [
  {
    icon: MessageCircleHeart,
    title: 'One place for everything',
    text: "Homes, jobs, businesses, news, and more -- all in one place, instead of a dozen different ones.",
  },
  {
    icon: Sparkles,
    title: 'Fresh, every day',
    text: 'A new board every morning, so what you see is what\'s actually happening right now.',
  },
  {
    icon: Send,
    title: 'In your language',
    text: "Read it however you're comfortable -- one login, one search, everything translated automatically.",
  },
];

export default function Welcome() {
  const navigate = useNavigate();
  const [goingTo, setGoingTo] = useState(null);
  const resolvedSites = listAllSites();

  const goToSite = async (id) => {
    if (goingTo) return;
    if (id === 'main') { navigate('/board'); return; }
    const site = resolvedSites.find((s) => s.id === id);
    if (!site) return;
    setGoingTo(id);
    try {
      await crossSiteNavigate(site.url);
    } finally {
      setGoingTo(null);
    }
  };

  return (
    <div className="welcome-page">
      <section className="welcome-hero">
        <div className="gs-container welcome-hero-inner">
          <span className="gs-board-hero-eyebrow"><Sun size={13} /> One family of sites</span>
          <h1 className="welcome-hero-title">
            Everything the community shares, <span>in one place.</span>
          </h1>
          <p className="welcome-hero-sub">
            Gut helps families find a home and make a living -- everything in one place, in your language.
          </p>
          <div className="welcome-hero-actions">
            <button type="button" className="gs-btn gs-btn-primary" onClick={() => navigate('/board')}>
              See today's board <ArrowRight size={15} />
            </button>
            <a href="#welcome-sites" className="gs-btn gs-btn-outline">Meet the Gut family</a>
          </div>
        </div>
      </section>

      <section className="welcome-section">
        <div className="gs-container">
          <h2 className="welcome-section-title">Why families use Gut</h2>
          <div className="welcome-steps">
            {HOW_IT_WORKS.map((step, i) => {
              const StepIcon = step.icon;
              return (
                <div className="welcome-step" key={step.title}>
                  <span className="welcome-step-num">{i + 1}</span>
                  <div className="welcome-step-icon"><StepIcon size={20} /></div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="welcome-section welcome-section-sites" id="welcome-sites">
        <div className="gs-container">
          <h2 className="welcome-section-title">One login. Five more doors.</h2>
          <p className="welcome-section-sub">
            Gut Shtick is the front door -- these are the rooms behind it. Signed in once, you're
            signed into all of them.
          </p>
          <div className="welcome-site-grid">
            {WELCOME_SITES.map((site) => {
              const SiteIcon = site.icon;
              return (
                <button
                  type="button"
                  key={site.id}
                  className={`welcome-site-card welcome-site-card-${site.id}`}
                  onClick={() => goToSite(site.id)}
                  disabled={goingTo !== null}
                  data-no-translate
                >
                  <div className="welcome-site-icon"><SiteIcon size={22} /></div>
                  <div className="welcome-site-copy">
                    <span className="welcome-site-tagline">{site.tagline}</span>
                    <h3>{site.name}</h3>
                    <p>{site.description}</p>
                  </div>
                  <span className="welcome-site-go">
                    {goingTo === site.id ? 'Opening…' : <>Visit <ArrowRight size={14} /></>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="welcome-section welcome-section-promise">
        <div className="gs-container">
          <h2 className="welcome-section-title">Our promise</h2>
          <ul className="welcome-promise-list">
            <li><Check size={16} /> Every listing and job, readable in your own language.</li>
            <li><Check size={16} /> Every post shows when it was really posted -- dead ones expire instead of lingering.</li>
            <li><Check size={16} /> Set up alerts once, and let Gut come find you instead of the other way around.</li>
          </ul>
          <div className="welcome-closing-actions">
            <button type="button" className="gs-btn gs-btn-primary" onClick={() => navigate('/signup')}>
              Join Gut
            </button>
            <button type="button" className="gs-btn gs-btn-outline" onClick={() => navigate('/board')}>
              Browse today's board
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
