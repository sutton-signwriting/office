# Build and test a standalone static site

Use SvelteKit with static prerendering, strict TypeScript, Markdown, typed data, local CSS and fonts, Node.js 22 and a locked npm install. This matches the neighboring rewrites while keeping builds independent of external data and sibling checkouts after dependency installation.

Exercise the built site over HTTP with Playwright and axe. Keep data validation at the import boundary and verify public output, including metadata, links, address choices and exclusions. Keep outbound availability and mailbox checks separate from repeatable CI. No backend, CMS, authentication, third-party runtime services or translation framework is needed.
