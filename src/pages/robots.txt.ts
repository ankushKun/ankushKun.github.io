import { absUrl } from '../lib/content';

// Crawlers only read robots.txt at the root, so the sitemaps of projects served under ankushkun.com from their own repos'
// GitHub Pages are listed here too.
const PROJECT_SITEMAPS = ['/newtab-mii-plaza/sitemap.xml', '/sh23ds/sitemap.xml', '/mixtunes/sitemap.xml', '/animedoro-timer/sitemap.xml'];

// Content-Signal (contentsignals.org) says what the site may be used for once it's crawled: search results, answers
// from AI tools that quote it, and training models. All three are allowed.
export const GET = () =>
  new Response(
    `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

Sitemap: ${absUrl('/sitemap.xml')}
${PROJECT_SITEMAPS.map((path) => `Sitemap: ${absUrl(path)}`).join('\n')}
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
