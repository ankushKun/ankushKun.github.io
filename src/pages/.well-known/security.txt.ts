// /.well-known/security.txt (RFC 9116): where to report a security problem with the site or its live apps.
// Expires is a year from the build, so a deploy keeps it current.
import { absUrl } from '../../lib/content';
import { AUTHOR } from '../../site';

export const GET = () => {
  const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().replace(/\.\d+Z$/, 'Z');
  return new Response(
    `Contact: mailto:${AUTHOR.email}
Expires: ${expires}
Preferred-Languages: en
Canonical: ${absUrl('/.well-known/security.txt')}
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
