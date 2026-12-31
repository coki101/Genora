# Third-party notices

This file records the third-party source code and direct dependencies intentionally included in the GENORA foundation.

## Reused source code

### Cloudflare Agents starter

- Source: https://github.com/cloudflare/agents-starter
- License: MIT
- Copyright: Cloudflare, Inc. (2025)
- Reuse: Vite/Cloudflare plugin integration pattern and minimal Wrangler configuration.
- Excluded: demo chat interface, demo tools, Workers AI provider, AI model configuration, and scheduling examples.

### shadcn-fintech UI primitives

- Source: https://github.com/abderrahimghazali/shadcn-fintech
- License: MIT
- Copyright: Abderrahim Ghazali (2026)
- Reuse: Button, Card, and class-name utility primitives, adapted to the GENORA shared UI package by changing local import paths.
- Excluded: banking pages, mock financial data, authentication screens, charts, and dashboard workflows.

The original MIT license texts are available in the source repositories. This attribution is retained in addition to the license notices below.

## Direct dependencies

| Package | Version | License | Upstream |
|---|---:|---|---|
| agents | 0.17.4 | MIT | https://github.com/cloudflare/agents |
| @cloudflare/vite-plugin | 2.2.2 | Apache-2.0 | https://github.com/cloudflare/workers-sdk |
| wrangler | 4.176.2 | Apache-2.0 | https://github.com/cloudflare/workers-sdk |
| react | 19.2.7 | MIT | https://github.com/facebook/react |
| react-dom | 19.2.7 | MIT | https://github.com/facebook/react |
| vite | 8.1.7 | MIT | https://github.com/vitejs/vite |
| @vitejs/plugin-react | 6.0.3 | MIT | https://github.com/vitejs/vite-plugin-react |
| tailwindcss | 4.3.1 | MIT | https://github.com/tailwindlabs/tailwindcss |
| @tailwindcss/vite | 4.3.1 | MIT | https://github.com/tailwindlabs/tailwindcss |
| @base-ui/react | 1.4.0 | MIT | https://github.com/mui/base-ui |
| class-variance-authority | 0.7.1 | Apache-2.0 | https://github.com/joe-bell/cva |
| clsx | 2.1.1 | MIT | https://github.com/lukeed/clsx |
| tailwind-merge | 3.5.0 | MIT | https://github.com/dcastil/tailwind-merge |
| typescript | 6.0.3 | Apache-2.0 | https://github.com/microsoft/TypeScript |
| @types/node | 26.0.1 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/react | 19.2.17 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |
| @types/react-dom | 19.2.3 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |

## License and dependency policy

- Keep upstream license and copyright notices when copying or adapting source files.
- Do not copy a repository wholesale when a small component or configuration is sufficient.
- Review transitive dependencies when the lockfile is generated and before distributing a release.
- No AI provider, paid API, database, external RPC provider, or secret is configured by this foundation.
