import React, { lazy } from 'react';
import Contact from '../Contact';
import NotFound from '../NotFound';
import RequireAuth from '../RequireAuth';
import { isLoggedIn } from '../auth';
import StillAvailableConfirm from '../StillAvailableConfirm';

const Calculators     = lazy(() => import('./Calculators'));
const Investing       = lazy(() => import('./Investing'));
const Budgeting       = lazy(() => import('./Budgeting'));
const Learn           = lazy(() => import('./Learn'));
const Tachlis         = lazy(() => import('./Tachlis'));
const TachlisPostPage = lazy(() => import('./TachlisPostPage'));
const AreaPage        = lazy(() => import('./AreaPage'));
const MyPosts         = lazy(() => import('./MyPosts'));
const MyMatches       = lazy(() => import('./MyMatches'));
const Talent          = lazy(() => import('./Talent'));
const TachlisGuestManage = lazy(() => import('./TachlisGuestManage'));

/** Gut Money's own routes -- same {path, element} shape as business/routes.js
 * and estates/routes.js, registered the same way via src/sites/registry.js.
 * Tachlis (moved here from the main site) keeps its original path literally
 * -- every existing bookmark/deep-link to /tachlis/post/:id keeps working
 * once it resolves against Money's own hostname instead. */
export default [
  { path: '/', element: <Tachlis /> },
  { path: '/calculators', element: <Calculators /> },
  { path: '/investing', element: <Investing /> },
  { path: '/budgeting', element: <Budgeting /> },
  { path: '/learn', element: <Learn /> },
  { path: '/tachlis', element: <Tachlis /> },
  // Campaign-link landing spot (see good-shtick-backend's campaigns module)
  // for "come post a job/resume" outreach -- lands straight on the post
  // form already open, no hunting for "New Post" first.
  { path: '/contribute', element: <Tachlis autoCompose /> },
  { path: '/tachlis/post/:id', element: <TachlisPostPage /> },
  { path: '/tachlis/areas/:areaSlug', element: <AreaPage /> },
  { path: '/my-tachlis-posts', element: <RequireAuth check={isLoggedIn}><MyPosts /></RequireAuth> },
  { path: '/my-matches', element: <RequireAuth check={isLoggedIn}><MyMatches /></RequireAuth> },
  { path: '/tachlis/talent', element: <Talent /> },
  { path: '/still-available/confirm/:token', element: <StillAvailableConfirm apiPrefix="/tachlis" /> },
  { path: '/guest/tachlis/:token', element: <TachlisGuestManage /> },
  { path: '/contact', element: <Contact /> },
  { path: '*', element: <NotFound /> },
];
