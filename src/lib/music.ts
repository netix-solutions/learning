import type { LandId } from '@/lib/journey';
import { isStudentRoute, studentTab } from '@/lib/student-routes';

/** Every track in public/music: one for home and lessons, one for each land, and one for Wizard World. */
export const TRACKS = ['home', 'park', 'trains', 'beach', 'dinos', 'candy', 'snow', 'space', 'wizard'] as const;
/** The track for a screen. Practice and My World play the land the child is in. */
export function musicFor(path: string | null, land: LandId): string | null {
  if (!path || !isStudentRoute(path)) return null;
  if (/^\/world(-preview)?\/wizard/.test(path)) return 'wizard';
  return path.startsWith('/practice') || path === '/quiz-preview' || studentTab(path) === 'world' ? land : 'home';
}
