// /indexnow.txt: the IndexNow key (INDEXNOW_KEY in src/site.ts), which IndexNow engines fetch to check that a
// list of changed pages really comes from this site (scripts/indexnow.mjs names this file as keyLocation).
import { INDEXNOW_KEY } from '../site';

export const GET = () => new Response(INDEXNOW_KEY, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
