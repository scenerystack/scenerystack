// Copyright 2026, University of Colorado Boulder

/**
 * Tests for the no-implementation-import-in-specs lint rule: a file inside a `specs/` tree may read common code and
 * the generated string modules of a repository under design, and may not read that repository's implementation.
 *
 * Each case names a filename, because the rule's whole subject is where a file sits and where its specifier lands.
 * The monorepo root is a temporary directory holding a corpus, so the reconstructed-repository case exercises the
 * real read rather than a stub.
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
const noImplementationImportInSpecs = require( './no-implementation-import-in-specs' );

const languageOptions = { parser: parser, ecmaVersion: 2022, sourceType: 'module' };

// A monorepo root on disk, so that the corpus a specs tree carries is read the way a lint run reads it. Two sims: one
// plain, and one that reconstructs a shared repository alongside itself.
const root = fs.mkdtempSync( path.join( os.tmpdir(), 'specs-boundary-' ) );
fs.mkdirSync( path.join( root, 'wave-on-a-string', 'specs' ), { recursive: true } );
fs.writeFileSync( path.join( root, 'wave-on-a-string', 'specs', 'corpus.json' ), JSON.stringify( { sim: 'wave-on-a-string' } ) );
fs.mkdirSync( path.join( root, 'fractions-intro', 'specs' ), { recursive: true } );
fs.writeFileSync( path.join( root, 'fractions-intro', 'specs', 'corpus.json' ),
  JSON.stringify( { sim: 'fractions-intro', reconstructRepos: [ 'fractions-common' ] } ) );

// The grouped layout, where the reconstructed repository sits in another group than the sim.
fs.mkdirSync( path.join( root, 'sims', 'fractions-intro', 'specs' ), { recursive: true } );
fs.writeFileSync( path.join( root, 'sims', 'fractions-intro', 'specs', 'corpus.json' ),
  JSON.stringify( { sim: 'fractions-intro', reconstructRepos: [ 'fractions-common' ] } ) );

const woas = file => path.join( root, 'wave-on-a-string', 'specs', file );
const groupedFractions = file => path.join( root, 'sims', 'fractions-intro', 'specs', file );
const fractions = file => path.join( root, 'fractions-intro', 'specs', file );

qunit.module( 'no-implementation-import-in-specs' );

qunit.test( 'common code and the generated string modules are readable', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );

  ruleTester.run( 'no-implementation-import-in-specs', noImplementationImportInSpecs, {
    valid: [

      // A reference is a real sim and is built from common code.
      { code: 'import Node from \'../../scenery/js/nodes/Node.js\';', filename: woas( 'WaveOnAStringReference.ts' ) },
      { code: 'import BooleanProperty from \'../../axon/js/BooleanProperty.js\';', filename: woas( 'WaveOnAStringReference.ts' ) },

      // The designed words, in the form a constructor can take.
      { code: 'import Fluent from \'../../wave-on-a-string/js/WaveOnAStringFluent.js\';', filename: woas( 'WaveOnAStringReference.ts' ) },
      { code: 'import Strings from \'../js/WaveOnAStringStrings.js\';', filename: woas( 'WaveOnAStringReference.ts' ) },
      { code: 'import Fluent from \'../js/WaveOnAStringFluent.js\';', filename: woas( 'WaveOnAStringReference.ts' ) },

      // A reconstructed repository's words are designed too.
      { code: 'import Fluent from \'../../fractions-common/js/FractionsCommonFluent.js\';', filename: fractions( 'reference.spec.ts' ) },
      { code: 'import Fluent from \'../../../sim-common/fractions-common/js/FractionsCommonFluent.js\';', filename: groupedFractions( 'reference.spec.ts' ) },

      // Another repository's implementation is not under design here, and the specs tree talking to itself is fine.
      { code: 'import MolarityModel from \'../../molarity/js/MolarityModel.js\';', filename: woas( 'WaveOnAStringReference.ts' ) },
      { code: 'import { spec } from \'../../design-lab/spec/lib/spec.js\';', filename: woas( 'tools.spec.ts' ) },

      // A bare specifier names a package, which cannot reach a repository's js/ tree.
      { code: 'import qunit from \'qunit\';', filename: woas( 'WaveOnAStringReference.ts' ) },

      // Outside a specs tree the rule says nothing; the sim reads its own implementation constantly.
      {
        code: 'import WaveOnAStringModel from \'./model/WaveOnAStringModel.js\';',
        filename: path.join( root, 'wave-on-a-string', 'js', 'WaveOnAStringScreen.ts' )
      }
    ],
    invalid: []
  } );
  assert.ok( true, 'valid cases produced no report' );
} );

qunit.test( 'a designed repository\'s implementation is not readable', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );
  const denied = /may not read its implementation/;

  ruleTester.run( 'no-implementation-import-in-specs', noImplementationImportInSpecs, {
    valid: [],
    invalid: [

      // The sim's own model, which is the case the boundary exists for.
      {
        code: 'import WaveOnAStringModel from \'../js/model/WaveOnAStringModel.js\';',
        filename: woas( 'WaveOnAStringReference.ts' ),
        errors: [ { message: denied } ]
      },

      // A constant at the top of js/ is still implementation, even beside the string modules.
      {
        code: 'import WOASConstants from \'../js/WOASConstants.js\';',
        filename: woas( 'WaveOnAStringReference.ts' ),
        errors: [ { message: denied } ]
      },

      // A module named like the generated ones but nested below js/ is not one of them.
      {
        code: 'import Fluent from \'../js/view/WaveOnAStringFluent.js\';',
        filename: woas( 'WaveOnAStringReference.ts' ),
        errors: [ { message: denied } ]
      },

      // Another repository's generated name does not open this repository's js/.
      {
        code: 'import Fluent from \'../js/MolarityFluent.js\';',
        filename: woas( 'WaveOnAStringReference.ts' ),
        errors: [ { message: denied } ]
      },

      // A reconstructed repository is under design, so its implementation is closed as well.
      {
        code: 'import FractionsCommonModel from \'../../fractions-common/js/FractionsCommonModel.js\';',
        filename: fractions( 'reference.spec.ts' ),
        errors: [ { message: denied } ]
      },

      // ...also when it sits in another group than the sim.
      {
        code: 'import FractionsCommonModel from \'../../../sim-common/fractions-common/js/FractionsCommonModel.js\';',
        filename: groupedFractions( 'reference.spec.ts' ),
        errors: [ { message: denied } ]
      },

      // Re-export and dynamic import reach just as far as an import does.
      {
        code: 'export { default } from \'../js/model/WaveOnAStringModel.js\';',
        filename: woas( 'WaveOnAStringReference.ts' ),
        errors: [ { message: denied } ]
      },
      {
        code: 'const m = await import( \'../js/model/WaveOnAStringModel.js\' );',
        filename: woas( 'WaveOnAStringReference.ts' ),
        errors: [ { message: denied } ]
      },

      // A computed specifier is read for its constant structure, so it cannot walk around the boundary. The template
      // expression below is the code under test rather than a string this file meant to interpolate.
      {
        // eslint-disable-next-line no-template-curly-in-string
        code: 'const m = await import( `../js/model/${name}.js` );',
        filename: woas( 'WaveOnAStringReference.ts' ),
        errors: [ { message: denied } ]
      }
    ]
  } );
  assert.ok( true, 'invalid cases each produced the expected report' );
} );
