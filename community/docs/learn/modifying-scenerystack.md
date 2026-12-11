--8<-- "api-reference-snippets.md"

# Modifying SceneryStack

This page outlines the process for checking out, modifying, and building SceneryStack, as well as how to use your
customized version effectively.

## Getting the Code

All of SceneryStack is in one repository, with each library under `src/`. Clone it, along with
[babel](https://github.com/phetsims/babel), which holds the translated strings, and install its dependencies:

```sh
git clone https://github.com/scenerystack/scenerystack.git
cd scenerystack
git clone https://github.com/phetsims/babel.git babel
npm ci
```

To update it later, run `git pull` in both.

## Modifying the Code

Each library's source is in `src/<library>/js/`, such as `src/scenery/js/`. You can modify any of these files, and
they will be picked up when you build SceneryStack.

## Building SceneryStack

To build SceneryStack, run:

```sh
npm run build
```

This writes the package to `build/`: the patched source in `build/src/` and the compiled output in `build/dist/`,
which also has the bundled versions. The `build` directory works as a standalone NPM package.

## Using Your Customized Version

You can refer to your built copy in your package.json's dependencies with:

```json
"scenerystack": "file:../scenerystack/build"
```

Use this instead of a version number to refer to your local copy of SceneryStack. After making this change, it is usually
best to run `npm install` to ensure that the dependencies are correctly linked.

## Contributing Changes

If you have made changes that you think would be beneficial to the community, consider contributing them back to the
SceneryStack project. See the [Contributing Guide](../CONTRIBUTING.md) for more information.
