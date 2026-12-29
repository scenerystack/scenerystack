# <img src="docs/assets/scenerystack-square.png" width="50"> SceneryStack Website

[![Website](https://img.shields.io/badge/scenerystack-website-blue)](https://scenerystack.org)
[![Discussions](https://img.shields.io/github/discussions/scenerystack/community)](https://github.com/orgs/scenerystack/discussions)
[![Matrix chat](https://img.shields.io/badge/chat-matrix-green)](https://matrix.to/#/##scenerystack:matrix.org)
![GitHub](https://img.shields.io/github/license/scenerystack/community)

This directory holds the source of [scenerystack.org](https://scenerystack.org/). The site is built with
[MkDocs](https://www.mkdocs.org/) and the [Material theme](https://squidfunk.github.io/mkdocs-material/).

- `docs/` holds the pages, with their scripts and styles.
- `mkdocs.yml` holds the navigation, plugins and theme settings.
- The API pages, the library bundles and the bicycle demo are generated. git ignores them.

To suggest a change, see the [Contribution Guide](./docs/CONTRIBUTING.md).

## Set up

Run every command from the SceneryStack root, which is the parent of `community/`. You need Node.js and Python 3.13.
Create a virtual environment outside the repository and activate it, then install the dependencies.

```sh
python3.13 -m venv ~/scenerystack-site
source ~/scenerystack-site/bin/activate
python -m pip install -r community/requirements.txt
npm ci
```

On Windows, activate it with `source ~/scenerystack-site/Scripts/activate` in Git Bash. Activate it again in each new
terminal.

## Preview your changes

Build the library and the API pages once.

```sh
npm run build
npm run generate-documentation
```

Then start the preview. After MkDocs finishes building, open the preview URL (usually `http://127.0.0.1:4173/`). The first
build can take a few minutes.

```sh
npm run dev:site
```

- Edit pages, JavaScript and CSS in `community/docs/` to see changes in the browser.
- After a change to `mkdocs.yml` or the API, run `npm run generate-documentation` and restart `dev:site`.
- After a change to the library, rebuild it and restart `dev:site`.
- For live edits to the bicycle itself, follow the [demo instructions](../demos/accessible-interaction-demo/README.md).
  Restart `dev:site` to rebuild the embedded demo.

`dev:site` serves the bicycle frames directly, so that only the parent page connects to MkDocs for live reload.

## Build the site

This builds everything from scratch into `community/site/`, just as it is published. It takes about five minutes, and fails
if MkDocs has any warning, such as a broken link.

```sh
npm run build:site
```

To look at the result, serve it at the root of a local address. The interactive examples need that.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory community/site
```

## Publish the site

A maintainer publishes the site by hand, using the [Website workflow](../.github/workflows/website.yml) in the public
repository. Nothing publishes it automatically, including a new release. The site always comes from a release, never from
`main`, so that it describes the version people install from npm.

1. Under Actions, choose Website, then "Run workflow". Select the release tag, or the release branch to correct the
   documentation between releases. Leave "publish" unchecked.
2. When the run finishes, download the `github-pages` artifact and extract the `artifact.tar` inside it into an empty
   directory. Serve that directory as described above, and look through the site. GitHub keeps the artifact for a week.
3. Run the workflow again on the same tag or branch with "publish" checked.
4. Check [scenerystack.org](https://scenerystack.org/), including an interactive example.

To test the build of any other branch, do only the first two steps.

The repository needs these settings once:

1. Under Settings, Pages, set the source to GitHub Actions and the custom domain to `scenerystack.org`.
2. Under Settings, Environments, `github-pages`, allow the release tags and release branches to deploy, and remove `main`.
   By default, GitHub allows only `main`.

## License

The libraries contained within [SceneryStack](http://scenerystack.org/) are licensed through the MIT License and freely available for use/reuse by anyone.
