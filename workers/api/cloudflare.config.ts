// The site's small API (src/index.js): the chat's GIF search, the latest post on X, search for agents and the PostHog proxy, at
// api.ankushkun.com, api.ankush.one and its workers.dev address. Nothing of it sits on ankushkun.com itself, which is GitHub Pages.
// Deploy from this folder with the Cloudflare CLI: `pnpm run deploy` (cf deploy --profile ankush).
// The Worker keeps its first name, ankush-gif-proxy, so its workers.dev address and secret stay put.
import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from './src/index.js' with { type: 'cf-worker' };

export default defineConfig({
  accountId: 'c19bfc6b0c700c267321ea7affb78bbd',
  worker: {
    name: 'ankush-gif-proxy',
    entrypoint,
    compatibilityDate: '2026-11-01',
    // Also on its workers.dev address, which turns off by default once it has a custom domain.
    workersDev: true,
    domains: ['api.ankushkun.com', 'api.ankush.one'],
    env: {
      // Klipy's key for the GIF search; its value is kept on Cloudflare, not here.
      KLIPY_KEY: bindings.secret(),
      // The site's Cloudflare AI Search index (every page of its sitemaps), for /.well-known/search.
      SEARCH: bindings.aiSearch({ name: 'ankushkun-com' }),
    },
  },
});
