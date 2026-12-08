// Copyright 2026, University of Colorado Boulder

/**
 * Tests for the no-view-imported-from-model lint rule: a model file does not import the view, by path or by a name
 * from the barrel, 'scenerystack'.
 *
 * cd perennial-alias
 * sage run node_modules/qunit/bin/qunit.js js/test/perennial-tests.js
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );
const qunit = require( 'qunit' );
const { RuleTester } = require( 'eslint' );
const parser = require( '@typescript-eslint/parser' );
const noViewImportedFromModel = require( './no-view-imported-from-model' );

const languageOptions = { parser: parser, ecmaVersion: 2022, sourceType: 'module' };

// The rule reads the barrel from disk, so the tests write a small one in a SceneryStack project of their own.
const projectDirectory = fs.mkdtempSync( path.join( os.tmpdir(), 'no-view-imported-from-model-' ) );
fs.mkdirSync( path.join( projectDirectory, 'src' ) );
fs.writeFileSync( path.join( projectDirectory, 'src', 'index.ts' ), [
  'import \'./barrelGuard.js\';',
  'export { default as Property } from \'./axon/js/Property.js\';',
  'export { default as ModelViewTransform2 } from \'./phetcommon/js/view/ModelViewTransform2.js\';',
  'export { default as GroupSelectView } from \'./scenery-phet/js/accessibility/group-sort/view/GroupSelectView.js\';',
  'export type { GroupSelectViewOptions } from \'./scenery-phet/js/accessibility/group-sort/view/GroupSelectView.js\';',
  'export { default as VibrationIndicator, type VibrationOptions } from \'./tappi/js/view/VibrationIndicator.js\';'
].join( '\n' ) );
const options = [ { projectDirectory: projectDirectory } ];

const root = path.resolve( path.sep, 'totality', 'projects', 'simstack', 'sims', 'my-sim', 'js' );
const model = path.join( root, 'common', 'model', 'MyModel.ts' );
const view = path.join( root, 'common', 'view', 'MyNode.ts' );
const viewOfModelScreen = path.join( root, 'model', 'view', 'ModelScreenView.ts' );

qunit.module( 'no-view-imported-from-model' );

qunit.test( 'a model file may not import the view by path', assert => {
  new RuleTester( { languageOptions: languageOptions } ).run( 'no-view-imported-from-model', noViewImportedFromModel, {
    valid: [
      { code: 'import MyNode from \'../view/MyNode.js\';', filename: view, options: options },
      { code: 'import MyNode from \'../view/MyNode.js\';', filename: viewOfModelScreen, options: options },
      { code: 'import Other from \'./Other.js\';', filename: model, options: options },
      { code: 'import type MyNode from \'../view/MyNode.js\';', filename: model, options: options },
      { code: 'import MyColors from \'../view/MyColors.js\';', filename: model, options: options },
      { code: 'import ModelViewTransform2 from \'../../../../../../scenerystack/src/phetcommon/js/view/ModelViewTransform2.js\';', filename: model, options: options }
    ],
    invalid: [
      { code: 'import MyNode from \'../view/MyNode.js\';', filename: model, options: options, errors: 1 }
    ]
  } );
  assert.ok( true, 'the rule tester throws on a failure' );
} );

qunit.test( 'a model file may not import the view from the barrel', assert => {
  new RuleTester( { languageOptions: languageOptions } ).run( 'no-view-imported-from-model', noViewImportedFromModel, {
    valid: [
      { code: 'import { GroupSelectView, VibrationIndicator } from \'scenerystack\';', filename: view, options: options },
      { code: 'import { Property, ModelViewTransform2 } from \'scenerystack\';', filename: model, options: options },

      // Types, whether the import or the barrel says so
      { code: 'import type { GroupSelectView } from \'scenerystack\';', filename: model, options: options },
      { code: 'import { Property, type GroupSelectView } from \'scenerystack\';', filename: model, options: options },
      { code: 'import { GroupSelectViewOptions, VibrationOptions } from \'scenerystack\';', filename: model, options: options },

      // A name that the barrel does not export is the type checker's to report
      { code: 'import { NotExported } from \'scenerystack\';', filename: model, options: options },

      // The published package's entry points are not the barrel
      { code: 'import { GroupSelectView } from \'scenerystack/scenery-phet\';', filename: model, options: options }
    ],
    invalid: [
      { code: 'import { Property, GroupSelectView } from \'scenerystack\';', filename: model, options: options, errors: 1 },
      { code: 'import { GroupSelectView as View, VibrationIndicator } from \'scenerystack\';', filename: model, options: options, errors: 2 }
    ]
  } );
  assert.ok( true, 'the rule tester throws on a failure' );
} );
