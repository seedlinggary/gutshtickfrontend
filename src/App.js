import './App.css';
import React, { lazy, Suspense, useEffect } from 'react';
import { Wrench, Hourglass } from 'lucide-react';

// Wraps EVERY route (see <Routes> below), not just games -- the old name/
// copy ("Game Loading… This game is still being set up") was written back
// when this only wrapped game routes, but it fires for any render error on
// any page (confirmed: a superadmin/random-page report of this exact text,
// no game involved).
//
// The actual most common trigger isn't a real bug at all: a lazy-loaded
// route chunk (every route above is `lazy(() => import(...))`) 404s after
// a new deploy ships new hashed filenames -- a tab that's been open since
// before that deploy is still holding yesterday's index.html, which points
// at chunk files that no longer exist. That's exactly "sometimes, random
// pages, and reloading fixes it": a reload fetches today's index.html with
// today's filenames and just works. So instead of a dead-end message,
// auto-reload once when the error looks like that (componentDidCatch,
// matched against the handful of phrasings browsers/Vite actually throw
// for a failed dynamic import). A sessionStorage guard, timestamped rather
// than one-shot, stops a genuinely broken deploy from reload-looping
// forever while still allowing a real recovery for a later, unrelated
// incident in the same tab.
const CHUNK_ERROR_RE = /dynamically imported module|Failed to fetch|Loading chunk|ChunkLoadError/i;
const CHUNK_RELOAD_GUARD_KEY = 'gs_chunk_reload_at';
const CHUNK_RELOAD_GUARD_MS = 10000;

class PageErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) {
    if (!CHUNK_ERROR_RE.test(String(error?.message || ''))) return;
    const last = Number(sessionStorage.getItem(CHUNK_RELOAD_GUARD_KEY) || 0);
    if (Date.now() - last > CHUNK_RELOAD_GUARD_MS) {
      sessionStorage.setItem(CHUNK_RELOAD_GUARD_KEY, Date.now().toString());
      window.location.reload();
    }
  }
  render() {
    if (this.state.error) {
      return (
        <div className="game-page" style={{ textAlign: 'center', paddingTop: 60 }}>
          <div className="gs-empty-icon"><Wrench size={26} /></div>
          <h2>Something went wrong loading this page</h2>
          <p style={{ color: 'var(--muted)' }}>This can happen right after a site update -- reloading usually fixes it.</p>
          <button className="gs-btn gs-btn-outline" onClick={() => window.location.reload()} style={{ marginTop: 16 }}>
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
import Home from './Home';
import Welcome from './Welcome';
import About from './About';
import Contact from './Contact';
import NotFound from './NotFound';
import AppNavbar from './Navbar';
import MobileTabBar from './MobileTabBar';
import Footer from './Footer';
import ScrollToTop from './ScrollToTop';
import VisitorTracker from './analytics/VisitorTracker';
import VercelAnalytics from './analytics/VercelAnalytics';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Disclaimer from './Disclaimer';
import ContentGuidelines from './ContentGuidelines';
import SignIn from './users/SignIn';
import SignUp from './users/SignUp';
import ForgotPassword from './users/ForgotPassword';
import Games from './games/Games';

// ── Rarely-visited / auth-gated pages — kept out of the main bundle so an
// anonymous visitor just reading the feed doesn't pay for admin tooling. ──────
const Profile             = lazy(() => import('./users/Profile'));
const CreateShtick        = lazy(() => import('./shtick/CreateShtick'));
const ContributePicker    = lazy(() => import('./ContributePicker'));
const GiveawayLanding     = lazy(() => import('./giveaways/GiveawayLanding'));
const ShtickGuestStatus   = lazy(() => import('./shtick/ShtickGuestStatus'));
const PostPage            = lazy(() => import('./feed/PostPage'));
const Hock                = lazy(() => import('./hock/Hock'));
const HockPostPage        = lazy(() => import('./hock/HockPostPage'));
const HockGuestManage     = lazy(() => import('./hock/HockGuestManage'));
const Marketplace                 = lazy(() => import('./marketplace/Marketplace'));
const MarketplaceListingForm      = lazy(() => import('./marketplace/MarketplaceListingForm'));
const MarketplaceGuestManage      = lazy(() => import('./marketplace/MarketplaceGuestManage'));
const MarketplaceListingProfile    = lazy(() => import('./marketplace/MarketplaceListingProfile'));
const PdfTools            = lazy(() => import('./pdf-tools/PdfTools'));
const MyMarketplace                = lazy(() => import('./marketplace/MyMarketplace'));
const TodayOnGut          = lazy(() => import('./TodayOnGut'));
const AlertConfirm        = lazy(() => import('./alerts/AlertConfirm'));
const CommentGuestManage      = lazy(() => import('./shtick/CommentGuestManage'));
const HockCommentGuestManage  = lazy(() => import('./hock/HockCommentGuestManage'));
const BusinessCommentGuestManage = lazy(() => import('./business/BusinessCommentGuestManage'));
const AlertUnsubscribe    = lazy(() => import('./alerts/AlertUnsubscribe'));
const WeeklyDigestUnsubscribe = lazy(() => import('./alerts/WeeklyDigestUnsubscribe'));
const MyAlerts            = lazy(() => import('./alerts/MyAlerts'));
const MyFeed              = lazy(() => import('./feed/MyFeed'));
const SearchResults       = lazy(() => import('./search/SearchResults'));
const AdminDashboard      = lazy(() => import('./admin/AdminDashboard'));
const SuperAdminDashboard = lazy(() => import('./admin/SuperAdminDashboard'));
const VersusWrapper       = lazy(() => import('./games/versus/VersusWrapper'));
const MultiWrapper        = lazy(() => import('./games/multi/MultiWrapper'));

// ── Original solo games (lazy — same treatment as the newer ones below) ───────
const Categories       = lazy(() => import('./games/Categories'));
const TriviaRush       = lazy(() => import('./games/TriviaRush'));
const Hangman         = lazy(() => import('./games/Hangman'));
const Snake           = lazy(() => import('./games/Snake'));
const Sudoku          = lazy(() => import('./games/Sudoku'));
const Minesweeper     = lazy(() => import('./games/Minesweeper'));
const Wordle          = lazy(() => import('./games/Wordle'));
const WordScramble    = lazy(() => import('./games/WordScramble'));
const Simon           = lazy(() => import('./games/Simon'));
const MemoryMatch     = lazy(() => import('./games/MemoryMatch'));
const TwoZeroFourEight = lazy(() => import('./games/TwoZeroFourEight'));
const LightsOut       = lazy(() => import('./games/LightsOut'));

// ── New solo strategy games (lazy — large files) ──────────────────────────────
const KenKen        = lazy(() => import('./games/solo/KenKen'));
const Kakuro        = lazy(() => import('./games/solo/Kakuro'));
const Nonogram      = lazy(() => import('./games/solo/Nonogram'));
const NQueens       = lazy(() => import('./games/solo/NQueens'));
const Futoshiki     = lazy(() => import('./games/solo/Futoshiki'));
const BinaryPuzzle  = lazy(() => import('./games/solo/BinaryPuzzle'));
const Skyscrapers   = lazy(() => import('./games/solo/Skyscrapers'));
const FifteenPuzzle = lazy(() => import('./games/solo/FifteenPuzzle'));
const TowersHanoi   = lazy(() => import('./games/solo/TowersOfHanoi'));
const FlowFree      = lazy(() => import('./games/solo/FlowFree'));
const Cryptogram    = lazy(() => import('./games/solo/Cryptogram'));
const Sokoban       = lazy(() => import('./games/solo/Sokoban'));
const Hashi         = lazy(() => import('./games/solo/Hashi'));
const Nurikabe      = lazy(() => import('./games/solo/Nurikabe'));
const Mastermind    = lazy(() => import('./games/solo/Mastermind'));

// ── Relaxing games (lazy — no scores/leaderboards, just something to do) ──────
const BagelFlight     = lazy(() => import('./games/BagelFlight'));
const Tetris         = lazy(() => import('./games/Tetris'));
const PacMan         = lazy(() => import('./games/PacMan'));
const Frogger        = lazy(() => import('./games/Frogger'));
const Pinball        = lazy(() => import('./games/Pinball'));
const Breakout       = lazy(() => import('./games/Breakout'));
const Asteroids      = lazy(() => import('./games/Asteroids'));
const BubbleTrouble  = lazy(() => import('./games/BubbleTrouble'));
const SpaceInvaders  = lazy(() => import('./games/SpaceInvaders'));
const MissileCommand = lazy(() => import('./games/MissileCommand'));
const TankDuel        = lazy(() => import('./games/TankDuel'));
const ColorByNumber  = lazy(() => import('./games/relaxing/ColorByNumber'));
const RoomDesigner   = lazy(() => import('./games/relaxing/RoomDesigner'));
const JigsawPuzzle   = lazy(() => import('./games/relaxing/JigsawPuzzle'));
const ZenGarden      = lazy(() => import('./games/relaxing/ZenGarden'));
const BubblePop      = lazy(() => import('./games/relaxing/BubblePop'));
const Tangram        = lazy(() => import('./games/relaxing/Tangram'));
const DotToDot       = lazy(() => import('./games/relaxing/DotToDot'));
const MandalaDraw    = lazy(() => import('./games/relaxing/MandalaDraw'));
const ChillWordSearch = lazy(() => import('./games/relaxing/ChillWordSearch'));
const ZenMatch3      = lazy(() => import('./games/relaxing/ZenMatch3'));
const Spirograph     = lazy(() => import('./games/relaxing/Spirograph'));
const FractalBloom   = lazy(() => import('./games/relaxing/FractalBloom'));
const LightTrails    = lazy(() => import('./games/relaxing/LightTrails'));
const StainedGlass   = lazy(() => import('./games/relaxing/StainedGlass'));
const Constellation  = lazy(() => import('./games/relaxing/Constellation'));
const DrawStudio     = lazy(() => import('./games/relaxing/DrawStudio'));

// ── Survival (lazy — infinite deckbuilder roguelikes, scored by level reached) ──
const TheAscent      = lazy(() => import('./games/TheAscent'));

import SoloGameShell from './games/SoloGameShell';
import { isLoggedIn, isAdmin, isSuperAdmin } from './auth';
import { getCurrentSite, isUnrecognizedHost, businessSiteDescriptor } from './siteMode';
import useResolvedCustomDomainSite from './business/site-builder/useResolvedCustomDomainSite';
import { SITES } from './sites/registry';
import SsoBootstrap from './SsoBootstrap';
import SiteBanner from './SiteBanner';
import AskGutWidget from './askgut/AskGutWidget';
import RequireAuth from './RequireAuth';
import { useFixedAds, FIXED_BANNER_PLACEMENTS } from './ads/AdSlot';
import { HomeAdSlot } from './ads/HomeAdSlots';
import { LanguageSelect } from '@guttools/translation-tool';

function GameFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
      <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
        <div className="gs-empty-icon"><Hourglass size={26} /></div>
        <p>Loading game…</p>
      </div>
    </div>
  );
}

function App() {
  const syncSite = getCurrentSite();
  // A host none of siteMode.js's synchronous checks recognized might still
  // be a business owner's own verified custom domain -- that can only be
  // confirmed with a lookup, so this only ever fires for a genuinely
  // unrecognized host (every main/sub-site/wildcard-subdomain host above
  // resolves instantly and never pays for this). See isUnrecognizedHost's
  // own comment for why those are excluded.
  const customDomain = useResolvedCustomDomainSite(!syncSite && isUnrecognizedHost());
  const resolving = !syncSite && customDomain.status === 'checking';
  const site = syncSite || (customDomain.status === 'found' ? businessSiteDescriptor(customDomain.subdomain) : null);
  const { ads: bannerAds, dismiss: dismissBanner } = useFixedAds(FIXED_BANNER_PLACEMENTS);
  useEffect(() => {
    // Only one site's theme class is ever active at a time -- clear every
    // registered site's class first so switching (via the ?site= dev
    // toggle) never leaves a stale one behind, then apply the current one.
    SITES.forEach((s) => document.body.classList.remove(s.themeClass));
    if (site) document.body.classList.add(site.themeClass);
    // Mirrors the `{site ? <site.Navbar /> : <><AppNavbar /><MobileTabBar /></>}`
    // choice below -- lets CSS (the fixed ad/cross-site-switcher/AskGut
    // widgets) know whether .mobile-tabbar is actually on screen to clear,
    // instead of every site paying its clearance unconditionally. See
    // index.css's .ad-slot-bottom/.cross-site-wrap/.askgut-wrap comments.
    document.body.classList.toggle('has-mobile-tabbar', !site);
  }, [site]);

  // Briefly shown only while checking whether an unrecognized host is a
  // verified custom domain -- normally skipped entirely (syncSite is
  // already set, or the host isn't a candidate at all). Deliberately bare
  // (no navbar/footer) since we don't yet know which site's chrome, if
  // any, belongs here.
  if (resolving) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="gs-spinner" />
      </div>
    );
  }

  return (
    <Router>
      <div className="App page-wrapper">
        <ScrollToTop />
        <VisitorTracker />
        <VercelAnalytics />
        <SsoBootstrap />
        <SiteBanner />
        {/* One shared instance for every site, pinned to the corner instead
            of living inline in each navbar's own nav-item list -- having it
            compete for space there with each site's own differently-sized
            set of nav links was what threw off the tabs' even spacing. Its
            own opaque background (see .lang-select-corner) also means it no
            longer depends on bleeding through the navbar's background color,
            which was unreadable on the main site's light navbar. */}
        <span className="lang-select-corner-wrap" data-no-translate>
          <LanguageSelect className="lang-select-corner" />
        </span>
        {/* Cross-site chat assistant, same "mounted once, outside the
            per-site router content" placement as the language selector
            right above -- visible on every site, see askgut/AskGutWidget.js. */}
        <AskGutWidget />
        {/* Fixed to the viewport, not to any page's scroll flow -- mounted once
            here (not per-page) so these 4 banners show up on every route of
            every site, instead of only the main site's homepage. */}
        <HomeAdSlot ads={bannerAds} dismiss={dismissBanner} placement="top" className="ad-slot-top" />
        <HomeAdSlot ads={bannerAds} dismiss={dismissBanner} placement="bottom" className="ad-slot-bottom" />
        <HomeAdSlot ads={bannerAds} dismiss={dismissBanner} placement="sidebar_left" className="ad-slot-sidebar ad-slot-sidebar-left" />
        <HomeAdSlot ads={bannerAds} dismiss={dismissBanner} placement="sidebar_right" className="ad-slot-sidebar ad-slot-sidebar-right" />
        {site ? <site.Navbar /> : <><AppNavbar /><MobileTabBar /></>}
        {/* The top banner is `position: fixed`, so by default it floats over
            whatever's at the top of the page underneath it (a heading, a
            masthead) instead of pushing it down -- only reserve that extra
            space when a top-banner ad is actually loaded, so pages don't
            carry permanent dead space when there's no ad to show there. */}
        <main className={`main-content${bannerAds.top ? ' has-top-ad' : ''}`}>
          <PageErrorBoundary>
          <Suspense fallback={<GameFallback />}>
            <Routes>
              {site ? (
                site.routes.map((r) => <Route key={r.path} path={r.path} element={r.element} />)
              ) : (
                <>
                  <Route path="/" element={<Welcome />} />
                  <Route path="/board" element={<Home />} />
                  <Route path="/feed/:category_id" element={<Home />} />
                  <Route path="/post/:id" element={<PostPage />} />

                  {/* ── Hock discussion forum (public to browse; a new post is
                      open to guests too -- Hock.js's inline composer reveals
                      its own guest-contact section instead of redirecting to
                      /signin when nobody's logged in) ── */}
                  <Route path="/hock" element={<Hock />} />
                  <Route path="/hock/post/:id" element={<HockPostPage />} />
                  <Route path="/guest/hock/:token" element={<HockGuestManage />} />
                  <Route path="/today" element={<TodayOnGut />} />

                  {/* ── PDF Tools -- view/merge/split/rotate/reorder PDFs,
                      entirely client-side (pdf.js + pdf-lib), no file ever
                      uploaded to us -- see src/pdf-tools/PdfTools.js ── */}
                  <Route path="/pdf-tools" element={<PdfTools />} />

                  {/* ── Community Marketplace (buy/sell/trade/giveaway; public to browse;
                      /new is open to guests too -- MarketplaceListingForm reveals its own
                      guest-contact section instead of redirecting to /signin) ── */}
                  <Route path="/marketplace" element={<Marketplace />} />
                  <Route path="/marketplace/new" element={<MarketplaceListingForm />} />
                  <Route path="/marketplace/mine" element={
                    <RequireAuth check={isLoggedIn}><MyMarketplace /></RequireAuth>
                  } />
                  <Route path="/marketplace/:idOrSlug/edit" element={
                    <RequireAuth check={isLoggedIn}><MarketplaceListingForm /></RequireAuth>
                  } />
                  <Route path="/marketplace/:idOrSlug" element={<MarketplaceListingProfile />} />
                  <Route path="/guest/marketplace/:token" element={<MarketplaceGuestManage />} />

                  {/* Open to guests too -- CreateShtick itself reveals a
                      guest-contact section instead of redirecting to
                      /signin when nobody's logged in (same "no account
                      required" pattern as every other site's create form). */}
                  <Route path="/CreateShtick" element={<CreateShtick />} />
                  <Route path="/guest/shtick/:token" element={<ShtickGuestStatus />} />

                  {/* Campaign-link landing spot when the destination site
                      isn't picked in advance -- see src/ContributePicker.js.
                      Each of Business/Estates/Money also has its own
                      /contribute landing directly on that site's own
                      guest-capable create form (see their routes.js). */}
                  <Route path="/contribute" element={<ContributePicker />} />
                </>
              )}

              {/* ── Shared across every REGISTERED site (main, Estates,
                  Money, Torah, Business/Community) -- but NOT a business-
                  site storefront, whose own page builder can name any of
                  its owner-authored pages "about"/"contact"/etc. (the
                  one-click "Add contact page" feature even defaults to
                  exactly that slug, see WebsitePagesPanel.js). React
                  Router ranks a literal path like "/about" above the
                  storefront's own "/:slug" catch-all regardless of
                  declaration order, so without this gate these 4 routes
                  would always win and the owner's own page could never be
                  reached -- confirmed live: a business's own "About" page,
                  always showing Gut Shtick's corporate About page instead. */}
              {site?.id !== 'business-site' && (
                <>
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/disclaimer" element={<Disclaimer />} />
                  <Route path="/content-guidelines" element={<ContentGuidelines />} />
                </>
              )}
              {/* Giveaway/campaign landing page -- reachable on every
                  hostname (same reasoning as /alerts below: a shared link
                  handed out on any channel shouldn't care which domain the
                  visitor opens it on), config-driven entirely from
                  backend/giveaways/ so a new campaign needs no code
                  change. Two path segments, so it never collides with a
                  business storefront's single-segment "/:slug" catch-all. */}
              <Route path="/campaign/:slug" element={<GiveawayLanding />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/signup/:paymentcanceled" element={<SignUp />} />
              <Route path="/forgotpassword" element={<ForgotPassword />} />
              <Route path="/profile" element={
                <RequireAuth check={isLoggedIn}><Profile /></RequireAuth>
              } />
              {/* Alerts are created from Estates/Money search pages too, so these
                  must be reachable on every site, not just the main consumer site
                  (previously nested inside the main-site-only branch above, which
                  meant /alerts simply didn't exist in the router on other sites). */}
              <Route path="/alerts/confirm/:token" element={<AlertConfirm />} />
              {/* Guest (no-account) comment management -- reachable on every
                  site, same reasoning as /alerts above, since the emailed
                  link doesn't know which domain the viewer opens it from. */}
              <Route path="/guest/comment/:token" element={<CommentGuestManage />} />
              <Route path="/guest/hock-comment/:token" element={<HockCommentGuestManage />} />
              <Route path="/guest/business-comment/:token" element={<BusinessCommentGuestManage />} />
              <Route path="/alerts/unsubscribe/:token" element={<AlertUnsubscribe />} />
              <Route path="/alerts" element={<RequireAuth check={isLoggedIn}><MyAlerts /></RequireAuth>} />
              {/* Stage 4's weekly digest unsubscribe link -- same "reachable
                  on every site" reasoning as /alerts above, since a
                  Tachlis job-match alert email (backend/tachlis/routes/
                  tachlis_post.py) now reuses this same link/token too. */}
              <Route path="/user/weekly-digest/unsubscribe/:token" element={<WeeklyDigestUnsubscribe />} />
              {/* Stage 4's personal feed -- spans every site's own activity
                  regardless of which site's domain it's opened from, same
                  reasoning as /alerts above. */}
              <Route path="/my-feed" element={<RequireAuth check={isLoggedIn}><MyFeed /></RequireAuth>} />
              {/* Global cross-site search (GlobalSearchBar, dropped into every
                  site's navbar below) -- same "reachable on every site"
                  reasoning as /alerts and /my-feed above. */}
              <Route path="/search" element={<SearchResults />} />
              <Route path="/admin" element={
                <RequireAuth check={isAdmin}><AdminDashboard /></RequireAuth>
              } />
              <Route path="/superadmin" element={
                <RequireAuth check={isSuperAdmin}><SuperAdminDashboard /></RequireAuth>
              } />

              {/* ── Games Hub (consumer site only, but harmless to leave reachable by direct link) ── */}
              {!site && <Route path="/games" element={<Games />} />}

              {/* ── Original solo games ── */}
              <Route path="/games/categories"   element={<SoloGameShell><Categories /></SoloGameShell>} />
              <Route path="/games/trivia-rush"  element={<SoloGameShell><TriviaRush /></SoloGameShell>} />
              <Route path="/games/hangman"      element={<SoloGameShell><Hangman /></SoloGameShell>} />
              <Route path="/games/snake"        element={<SoloGameShell><Snake /></SoloGameShell>} />
              <Route path="/games/sudoku"       element={<SoloGameShell><Sudoku /></SoloGameShell>} />
              <Route path="/games/minesweeper"  element={<SoloGameShell><Minesweeper /></SoloGameShell>} />
              <Route path="/games/wordle"       element={<SoloGameShell><Wordle /></SoloGameShell>} />
              <Route path="/games/word-scramble"element={<SoloGameShell><WordScramble /></SoloGameShell>} />
              <Route path="/games/simon"        element={<SoloGameShell><Simon /></SoloGameShell>} />
              <Route path="/games/memory-match" element={<SoloGameShell><MemoryMatch /></SoloGameShell>} />
              <Route path="/games/2048"         element={<SoloGameShell><TwoZeroFourEight /></SoloGameShell>} />
              <Route path="/games/lights-out"   element={<SoloGameShell><LightsOut /></SoloGameShell>} />

              {/* ── New solo strategy games ── */}
              <Route path="/games/kenken"        element={<SoloGameShell><KenKen /></SoloGameShell>} />
              <Route path="/games/kakuro"        element={<SoloGameShell><Kakuro /></SoloGameShell>} />
              <Route path="/games/nonogram"      element={<SoloGameShell><Nonogram /></SoloGameShell>} />
              <Route path="/games/n-queens"      element={<SoloGameShell><NQueens /></SoloGameShell>} />
              <Route path="/games/futoshiki"     element={<SoloGameShell><Futoshiki /></SoloGameShell>} />
              <Route path="/games/binary-puzzle" element={<SoloGameShell><BinaryPuzzle /></SoloGameShell>} />
              <Route path="/games/skyscrapers"   element={<SoloGameShell><Skyscrapers /></SoloGameShell>} />
              <Route path="/games/fifteen-puzzle"element={<SoloGameShell><FifteenPuzzle /></SoloGameShell>} />
              <Route path="/games/towers-hanoi"  element={<SoloGameShell><TowersHanoi /></SoloGameShell>} />
              <Route path="/games/flow-free"     element={<SoloGameShell><FlowFree /></SoloGameShell>} />
              <Route path="/games/cryptogram"    element={<SoloGameShell><Cryptogram /></SoloGameShell>} />
              <Route path="/games/sokoban"       element={<SoloGameShell><Sokoban /></SoloGameShell>} />
              <Route path="/games/hashi"         element={<SoloGameShell><Hashi /></SoloGameShell>} />
              <Route path="/games/nurikabe"      element={<SoloGameShell><Nurikabe /></SoloGameShell>} />
              <Route path="/games/mastermind"    element={<SoloGameShell><Mastermind /></SoloGameShell>} />
              <Route path="/games/the-ascent"    element={<SoloGameShell><TheAscent /></SoloGameShell>} />

              {/* ── Nostalgic arcade ── */}
              <Route path="/games/bagel-flight"     element={<SoloGameShell><BagelFlight /></SoloGameShell>} />
              <Route path="/games/tetris"           element={<SoloGameShell><Tetris /></SoloGameShell>} />
              <Route path="/games/pacman"           element={<SoloGameShell><PacMan /></SoloGameShell>} />
              <Route path="/games/frogger"          element={<SoloGameShell><Frogger /></SoloGameShell>} />
              <Route path="/games/pinball"          element={<SoloGameShell><Pinball /></SoloGameShell>} />
              <Route path="/games/breakout"         element={<SoloGameShell><Breakout /></SoloGameShell>} />
              <Route path="/games/asteroids"        element={<SoloGameShell><Asteroids /></SoloGameShell>} />
              <Route path="/games/bubble-trouble"   element={<SoloGameShell><BubbleTrouble /></SoloGameShell>} />
              <Route path="/games/space-invaders"   element={<SoloGameShell><SpaceInvaders /></SoloGameShell>} />
              <Route path="/games/missile-command"  element={<SoloGameShell><MissileCommand /></SoloGameShell>} />
              <Route path="/games/tank-duel"        element={<SoloGameShell><TankDuel /></SoloGameShell>} />

              {/* ── Relaxing games ── */}
              <Route path="/games/color-by-number"  element={<SoloGameShell><ColorByNumber /></SoloGameShell>} />
              <Route path="/games/room-designer"    element={<SoloGameShell><RoomDesigner /></SoloGameShell>} />
              <Route path="/games/jigsaw-puzzle"    element={<SoloGameShell><JigsawPuzzle /></SoloGameShell>} />
              <Route path="/games/zen-garden"       element={<SoloGameShell><ZenGarden /></SoloGameShell>} />
              <Route path="/games/bubble-pop"       element={<SoloGameShell><BubblePop /></SoloGameShell>} />
              <Route path="/games/tangram"          element={<SoloGameShell><Tangram /></SoloGameShell>} />
              <Route path="/games/dot-to-dot"       element={<SoloGameShell><DotToDot /></SoloGameShell>} />
              <Route path="/games/mandala-draw"     element={<SoloGameShell><MandalaDraw /></SoloGameShell>} />
              <Route path="/games/word-search-chill"element={<SoloGameShell><ChillWordSearch /></SoloGameShell>} />
              <Route path="/games/zen-match3"       element={<SoloGameShell><ZenMatch3 /></SoloGameShell>} />
              <Route path="/games/spirograph"       element={<SoloGameShell><Spirograph /></SoloGameShell>} />
              <Route path="/games/fractal-bloom"    element={<SoloGameShell><FractalBloom /></SoloGameShell>} />
              <Route path="/games/light-trails"     element={<SoloGameShell><LightTrails /></SoloGameShell>} />
              <Route path="/games/stained-glass"    element={<SoloGameShell><StainedGlass /></SoloGameShell>} />
              <Route path="/games/constellation"    element={<SoloGameShell><Constellation /></SoloGameShell>} />
              <Route path="/games/draw-studio"      element={<SoloGameShell><DrawStudio /></SoloGameShell>} />

              {/* ── 1v1 games (lobby → game) ── */}
              <Route path="/games/versus/:gameId" element={<VersusWrapper />} />

              {/* ── Multiplayer games (lobby → game) ── */}
              <Route path="/games/multi/:gameId" element={<MultiWrapper />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </PageErrorBoundary>
        </main>
        {/* A business-owner storefront ('business-site') renders its OWN
            theme-driven SiteFooter.js inside each page body already (see
            BusinessSitePublic.js/BusinessSitePageBySlug.js) -- Footer.js
            below only knows the 5 REGISTERED sub-sites (its own BRAND/
            SITE_NAV maps), so for this one it would silently fall back to
            generic Gut Shtick branding, showing underneath (or instead of)
            the business's real themed footer. */}
        {site?.id !== 'business-site' && <Footer />}
      </div>
    </Router>
  );
}

export default App;
