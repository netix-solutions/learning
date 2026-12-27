/** Shared route rules keep the child shell consistent across real and QA screens. */
const CHILD_ROUTES = [
  '/reading', '/book-preview', '/home', '/home-preview', '/learn', '/learn-preview', '/practice', '/quiz-preview',
  '/rewards', '/garden', '/train', '/train-preview', '/dinosaurs', '/bakery', '/characters',
  '/interaction-preview', '/math-preview', '/math-layout-preview', '/reading-preview', '/science-preview',
];
export function isStudentRoute(path: string | null) {
  return !!path && CHILD_ROUTES.some(route => path === route || path.startsWith(`${route}/`));
}
/** Screens that fill the display and never scroll the page. Marketing, legal and admin pages are ordinary web pages. */
const OTHER_APP_ROUTES = ['/parent', '/kids', '/welcome', '/login', '/signup', '/forgot-password', '/reset-password', '/shop', '/collection'];
export function isAppRoute(path: string | null) {
  return isStudentRoute(path) || (!!path && OTHER_APP_ROUTES.some(route => path === route || path.startsWith(`${route}/`)));
}
export function studentTab(path: string) {
  if (path.startsWith('/reading') || path === '/book-preview' || path.startsWith('/practice') || path === '/quiz-preview' || path.includes('math-') || path === '/reading-preview' || path === '/science-preview' || path === '/interaction-preview') return 'practice';
  if (path.startsWith('/learn')) return 'learn';
  if (['/rewards','/garden','/train','/train-preview','/dinosaurs','/bakery','/characters'].includes(path)) return 'rewards';
  return 'home';
}
