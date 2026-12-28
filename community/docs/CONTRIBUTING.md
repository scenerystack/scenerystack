# Contribution Guide

We're excited to have you here! Your interest in contributing to SceneryStack is very welcome and quite appreciated. Please read the following carefully, according to how you'd like to contribute to the community. Make sure your participation aligns with the [Code of Conduct](CODE_OF_CONDUCT.md).

## How Can I Contribute?

### 0. Contributing to Open-Source Projects

Never participated in an open-source project? Just ask in any of [our community platforms](community/join.md)!

You'll find some good general advice in resources such as this [article from FreeCodeCamp](https://www.freecodecamp.org/news/how-to-contribute-to-open-source/).

### 1. Code Contributions (Bug Fixes, Features, etc.)

All of SceneryStack is in one repository, [scenerystack/scenerystack](https://github.com/scenerystack/scenerystack). Each library is a directory under `src/`, such as `src/scenery` or `src/kite`, and issues and pull requests for every library go to that repository. Some libraries depend on others; for instance, `Sun` is built upon `Scenery` to design UI components.

!!! tip inline end ""
    Check out the [SceneryStack:Help Wanted](https://github.com/orgs/scenerystack/projects/4/views/1) board for some issues that are ready for contributions.
👉 If you're considering making an addition or a fix that isn't already documented, initiate by opening an issue and getting community feedback.

Get started with code contributions by following the [steps outlined below](#steps-for-code-contribution).

### 2. Documentation Enhancements

We welcome improvements to our documentation. The source is in the [`community/`](https://github.com/scenerystack/scenerystack/tree/main/community) directory, and a change to it follows the same [steps](#steps-for-code-contribution) as a change to the code. This includes:

- Adding new tutorial documentation, API documentation for any library, library READMEs, and more
- Refine or correct existing documentation
- Providing translations to existing documentation

### 3. Partnerships or Financial Contributions

Got a unique idea or suggestion? Interested in partnering with SceneryStack? We're all ears!

- Reach out to us on the [Discussions forum or chat platforms](community/join.md).

Individuals or groups interested in making a financial contribution can do so at our [SceneryStack Network For Good page](https://giveto.colorado.edu/campaigns/59135/donations/), every bit helps!

## Steps for Code Contribution

Contributing is streamlined with the following steps:

### 1. Make an Issue and Review Contribution Guidelines

1. Start by [opening an issue](https://github.com/scenerystack/scenerystack/issues/new) in `scenerystack/scenerystack`, which tracks every library and this website.
   - Unsure whether something is a bug, or how to describe it? Ask on the [Discussion forum](https://github.com/orgs/scenerystack/discussions).
2. Familiarize yourself with the standard [CODE_OF_CONDUCT](CODE_OF_CONDUCT.md).
3. Please sign the [Contributor License Agreement](./community/CLA.md) before diving in.

### 2. Fork SceneryStack and Make Changes

1. **Fork the repository on GitHub**:
    - Go to [scenerystack/scenerystack](https://github.com/scenerystack/scenerystack).
    - Click the "Fork" button at the top right of the page.
    - This will create a copy of the repository under your GitHub account.

2. **Clone your fork and install its dependencies** (see [Modifying SceneryStack](learn/modifying-scenerystack.md#getting-the-code) for more details):

    ```sh
    git clone https://github.com/<your-username>/scenerystack.git
    cd scenerystack
    npm ci
    ```

3. **Create a branch for your change**:

    ```sh
    git switch -c <branch-name>
    ```

4. **Make your changes.** Each library's source is in `src/<library>/js/`, and this website is in `community/docs/`. Make sure your code is well-documented and follows the [code style guide](./info-sync/coding-conventions.md).

5. **Check your changes by building SceneryStack**:

    ```sh
    npm run build
    ```

    The build type-checks every library, looks for circular imports and bundles the package, so it takes a while. It is the check to run before you open a pull request, and it succeeded if it ends without an error. Include any other testing you did in the pull request description.

### 3. Submit a Pull Request

1. **Commit your changes and push your branch to your fork**:

    ```sh
    git push -u origin <branch-name>
    ```

2. **Create a pull request**:
    - Go to your fork on GitHub.
    - You should see a prompt to create a pull request for the recently pushed branch.
    - Click "Compare & pull request".
    - Check that the base repository is `scenerystack/scenerystack` and the base branch is `main`.
    - Fill out the pull request form with a descriptive title and detailed description of your change. The form starts with our pull request template.
    - Link your issue by its full URL, such as `https://github.com/scenerystack/scenerystack/issues/60`.
    - Submit the pull request.

3. **Respond to feedback**:
    - A maintainer will review your pull request and may provide feedback.
    - Make any necessary changes, commit them, and push them to your fork:

        ```sh
        git push
        ```

    - If `main` has changed since you forked, use "Sync fork" on your fork's page on GitHub, then bring your branch up to date with `git pull --rebase origin main`.

4. **Merge the pull request**:
    - Once your pull request is approved, a maintainer will squash merge it into the `main` branch of `scenerystack/scenerystack`, as one commit with you as its author. Your changes will be included in the next release of SceneryStack.

Replace `<your-username>` with your GitHub username and `<branch-name>` with a short name for your change.

Celebrate your contribution and post about it on the [Discussions forum](https://github.com/orgs/scenerystack/discussions)!

If you're interested in contributing further, check out the [open issues](https://github.com/orgs/scenerystack/projects/4/views/1).

## Questions? Get in Touch

Connect with our community on the [Discussions forum](https://github.com/orgs/scenerystack/discussions) or through [Matrix](community/join.md).

??? note "How do I contribute to PhET Interactive Simulations?"

    PhET has its own community and ecosystem of simulations, teacher activities, translations and more. See the [PhET website](https://phet.colorado.edu/) for more information.
