// Copyright 2026, University of Colorado Boulder

/**
 * Stops anything that loads the SceneryStack barrel, index.ts, when code runs.
 *
 * The barrel is for the type checker and the editor. Loading it would load every file of every library. So a tool that
 * transpiles or bundles source first replaces each import from 'scenerystack' with imports of the files the names come
 * from. A tool that does not do that resolves 'scenerystack' to the barrel, which imports this module before any
 * library, and stops here. See sim-tooling/build-tools/js/common/sceneryStackImports.ts
 *
 * The project's package.json lists this file as having side effects. Without that, a bundler would take it to have
 * none, like the rest of the package, and would drop the import.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

export {};

throw new Error( 'The SceneryStack barrel was loaded. A tool that transpiles or bundles source must replace each ' +
                 'import from "scenerystack" first. See sceneryStackImports.ts in simstack/sim-tooling/build-tools/js/common' );
