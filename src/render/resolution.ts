import { LOOK } from '../config';

/** (By itself, as the title's Settings name it before anything that draws has been fetched.) */
export function resolutionName(index: number): string {
  const h = LOOK.heights[index] ?? 0;
  return h === 0 ? '기본' : `${h}줄`;
}
