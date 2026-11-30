import React from 'react';
import { ScrollText, ExternalLink } from 'lucide-react';

/** Weekly printable Torah pamphlets, gathered from a handful of Orthodox/
 * Ultra-Orthodox publishers -- each card links straight to that
 * publisher's own site (never a copy hosted here), since a new issue
 * comes out every week and the publisher's own page is the only place
 * that's ever actually current. Curated by hand (same reasoning as
 * src/ai/communities.py's own "hardcoded, not scraped" choice elsewhere
 * in this project): a small, rarely-changing list of real publishers
 * doesn't need an admin CRUD/backend table to stay accurate. */
const PAMPHLETS = [
  {
    name: 'Torah Tidbits',
    publisher: 'OU Israel',
    description: "A weekly Torah pamphlet from the OU Israel Center -- parsha insights, Torah thoughts, and practical halacha, free to download and print every week.",
    url: 'https://www.torahtidbits.com/',
  },
  {
    name: 'HaMizrachi',
    publisher: 'World Mizrachi (Religious Zionist movement)',
    description: 'A weekly magazine on the parsha from the Religious Zionist movement, with divrei Torah from rabbis around the world -- offered in an economy and a full-printing edition.',
    url: 'https://mizrachi.org/hamizrachiweekly',
  },
  {
    name: 'Kol Torah',
    publisher: 'Torah Academy of Bergen County (TABC)',
    description: 'A student-written weekly Torah journal from a Modern Orthodox yeshiva high school, covering the parsha and halacha -- published every week since 1991.',
    url: 'https://www.koltorah.org/',
  },
  {
    name: 'Torah Weekly',
    publisher: 'Ohr Somayach',
    description: 'Parsha overviews and insights from the rabbis of Ohr Somayach, a well-known Jerusalem yeshiva for Torah study.',
    url: 'https://ohr.edu/',
  },
  {
    name: 'The Internet Parsha Sheet',
    publisher: 'Parsha.net',
    description: 'One weekly sheet collecting divrei Torah on the parsha from a range of Orthodox rabbis -- online every week continuously since 1995, available as PDF or Word.',
    url: 'https://www.parsha.net/',
  },
  {
    name: 'Parshah',
    publisher: 'Chabad-Lubavitch',
    description: 'An in-depth weekly look at the parsha drawing on the Midrash, Talmud, and Chassidic masters -- each week’s portion offered as a printable PDF.',
    url: 'https://www.chabad.org/parshah',
  },
  {
    name: 'Drasha & Rabbi Frand on the Parsha',
    publisher: 'Torah.org (Project Genesis)',
    description: 'Weekly Torah essays from Yeshivish rabbis including Rabbi Yissocher Frand and Rabbi Mordechai Kamenetzky -- one of the oldest Torah sites on the internet, running continuously since the 1990s.',
    url: 'https://torah.org/',
  },
  {
    name: 'Pirchei Weekly',
    publisher: 'Agudath Israel of America',
    description: 'A free weekly parsha sheet for children and families from the national Orthodox Jewish organization -- download it by parsha, or get it by email every week.',
    url: 'https://agudah.org/',
  },
  {
    name: 'Parsha Partner',
    publisher: 'Partners in Torah',
    description: 'A free weekly study guide on the parsha from a national Torah-study outreach organization -- downloadable as a PDF every week.',
    url: 'https://partnersintorah.org/',
  },
];

export default function Pamphlets() {
  return (
    <div className="feed-section">
      <div className="gs-container" style={{ maxWidth: 720 }}>
        <div className="tor-masthead">
          <div className="tor-masthead-kicker"><ScrollText size={13} /> Weekly Pamphlets</div>
          <h1 className="tor-masthead-title">Print-ready Torah, every week</h1>
          <p className="tor-masthead-sub">
            A handful of Orthodox and Ultra-Orthodox weekly Torah publications, all in one place.
            Each one puts out a new issue every week -- click through to the publisher's own page
            for this week's.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {PAMPHLETS.map((p) => (
            <div key={p.name} className="gs-card" style={{ padding: '16px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17 }}>{p.name}</h3>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{p.publisher}</span>
                </div>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gs-btn gs-btn-primary gs-btn-sm"
                  style={{ flexShrink: 0 }}
                >
                  Get this week's issue <ExternalLink size={13} />
                </a>
              </div>
              <p style={{ margin: '10px 0 0', fontSize: 14, lineHeight: 1.5, color: 'var(--text, inherit)' }}>
                {p.description}
              </p>
            </div>
          ))}
        </div>

        <p style={{ marginTop: 20, fontSize: 12.5, color: 'var(--muted)', textAlign: 'center' }}>
          Each link goes straight to that publisher's own site -- Gut doesn't host or edit their
          pamphlets, just gathers where to find them. Check back weekly for the newest issue.
        </p>
      </div>
    </div>
  );
}
