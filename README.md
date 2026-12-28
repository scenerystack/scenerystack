scenerystack
=======

Built version of SceneryStack, a framework for multimodal and inclusive Interactive Web Applications using Typescript.

See [scenerystack.org](https://scenerystack.org) for more information.

## Installation

```bash
npm install scenerystack
```

## Building from Source

All of SceneryStack is in this repository, with each library under `src/`. Clone it, along with
[babel](https://github.com/phetsims/babel), which holds the translated strings, and build:

```bash
git clone https://github.com/scenerystack/scenerystack.git
cd scenerystack
git clone https://github.com/phetsims/babel.git babel
npm ci
npm run build
```

The built package is in `build/`. Refer to it in your package.json's dependencies with
`"scenerystack": "file:../scenerystack/build"` (or the equivalent path).

## Modifying SceneryStack

Each library's source is in `src/<library>/js/`, such as `src/scenery/js/`. Make your changes there, then run
`npm run build` again.

[scenerystack.org](https://scenerystack.org) has more information about each library.

## Contributing

Issues and pull requests are welcome in this repository. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to make one.
