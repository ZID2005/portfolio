// Vercel serves this handler at /api/github-activity.
import { getActivity } from '../lib/github-activity.js';

export function GET(request) {
  const url = new URL(request.url);
  return getActivity(url.searchParams.get('refresh') === '1');
}
