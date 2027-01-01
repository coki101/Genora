# Third-party notices

This file records the third-party source code and direct dependencies intentionally included in GENORA.

## Reused source code

### Cloudflare Agents starter
- Source: https://github.com/cloudflare/agents-starter
- License: MIT
- Copyright: Cloudflare, Inc. (2025)
- Reuse: Vite/Cloudflare integration pattern and minimal Wrangler configuration.
- Excluded: demo chat interface, demo tools, provider setup, and scheduling examples.

### shadcn-fintech UI primitives
- Source: https://github.com/abderrahimghazali/shadcn-fintech
- License: MIT
- Copyright: Abderrahim Ghazali (2026)
- Reuse: Button, Card, and class-name utility primitives, adapted to GENORA's shared UI package.
- Excluded: banking pages, mock financial data, authentication screens, charts, and dashboard workflows.

The original MIT license texts remain available in the source repositories. Attribution is retained here alongside the license notice below.

## Direct dependencies

| Package | Version | License | Upstream |
|---|---:|---|---|
| cf | 1.4.0 | MIT OR Apache-2.0 | https://github.com/cloudflare/cf |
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

- Preserve upstream notices when copying or adapting source files.
- Reuse only the components and packages required by GENORA.
- Review resolved transitive dependencies before distributing a release.
- The Cloudflare CLI `cf` is used for the Vite Workers projects; Wrangler remains used by the API Worker.
- Do not commit provider credentials or local environment files.

## Included MIT license text

The following MIT license notice is retained for the adapted UI primitives from shadcn-fintech.

```text
MIT License

Copyright (c) 2026 Abderrahim Ghazali

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
