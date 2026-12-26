# Resume Website

A personal resume website with a Markdown-powered resume and an editor for updating it. The React frontend displays the published resume and provides an authenticated editing page. A Hono API running on Cloudflare Workers reads and writes the resume in Cloudflare R2, with Cloudflare Access protecting the API.

The repository is a pnpm and Nx workspace containing the frontend and backend projects.

## Getting started

### Prerequisites

- [nvm](https://github.com/nvm-sh/nvm) (use [nvm-windows](https://github.com/coreybutler/nvm-windows) on Windows)
- [GitHub CLI](https://cli.github.com/)
- [actionlint](https://github.com/rhysd/actionlint#install)

Install the `actions-lock` GitHub CLI extension:

```sh
gh auth login
gh extension install github/gh-actions-lock
```

### Install dependencies

Use the Node.js version pinned in `.node-version`, then install the pinned pnpm version. npm is included with Node.js.

```sh
nvm install <version-from-.node-version>
nvm use <version-from-.node-version>
npm install --global pnpm
pnpm install
```

### Run locally

Start the frontend and backend in separate terminals from the repository root:

```sh
pnpm --filter frontend start
pnpm --filter backend start
```

Run the checks for all projects with `pnpm check`. Cloudflare build and deploy tasks still need their deployment environment values.
