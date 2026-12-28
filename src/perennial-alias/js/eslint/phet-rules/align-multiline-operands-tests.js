// Copyright 2026, University of Colorado Boulder

/**
 * Tests for the align-multiline-operands lint rule, in two layers. Unit cases exercise one alignment decision each,
 * with the output ESLint produces in a single fix pass. The fixture case runs the rule with repeated fixing over a
 * file of every edge case found so far and requires the result to be byte-identical to what IntelliJ IDEA's formatter
 * produced from the same input with PhET's code style, which is the standard the rule exists to reproduce.
 *
 * cd projects/simstack/sim-tooling/tests
 * npm run test-perennial
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

const fs = require( 'fs' );
const path = require( 'path' );
const { ESLint, RuleTester } = require( 'eslint' );
const parser = require( '@typescript-eslint/parser' );
const alignMultilineOperands = require( './align-multiline-operands' );

const languageOptions = { parser: parser, ecmaVersion: 2022, sourceType: 'module' };

// The instance the test runner sets. Requiring 'qunit' here would load SceneryStack's own copy, whose tests never run.
const qunit = QUnit;

qunit.module( 'align-multiline-operands' );

qunit.test( 'unit cases', assert => {
  const ruleTester = new RuleTester( { languageOptions: languageOptions } );

  ruleTester.run( 'align-multiline-operands', alignMultilineOperands, {
    valid: [

      // Single-line expressions are never checked.
      'const x = cond ? a : b + c;',

      // Aligned ternaries, operator-last and operator-first, and an aligned chain.
      `const label = other === 'a' ? 'apple' :
              other === 'b' ? 'banana' :
              'cherry';`,
      `const x = cond
          ? a
          : b;`,
      `return vertical ? new Bounds2( a, b, c, d ) :
       new Bounds2( d, c, b, a );`,

      // Aligned binary and logical chains, including one whose inner operator begins mid-line.
      `const sum = first +
            second +
            third;`,
      `const z = 0.2 + ( a - b ) * 0.8 /
          ( c - b );`,
      `const ok = cond &&
           a > 0 ||
           b > 0;`,

      // The chain passes through a call with the same operator, so the continuation aligns with the outer operand.
      `const w = a + fn( b +
          c );`,

      // A different operator across a call or parentheses starts its own chain.
      `const w = a && fn( b ||
                   c );`,
      `const z = a + ( b *
                c );`,

      // The same operator crosses parentheses and a template literal's embedded expression.
      `const z = a + ( b +
          c );`,
      `const t = s + \`\${a +
          b}\`;`,

      // A ternary inside parentheses has its own alignment.
      `const z = a + ( cond ? 1 :
                2 );`,

      // A `:` that begins its line goes under its `?`.
      `const x = cond ? a
               : b;`,

      // A bare object or array literal that begins a line is indented one level in from the expression's line.
      `const y = cond ? null :
  { p: 1 };`,
      `const y = cond ?
  [ 1, 2 ] :
  [ 3 ];`,

      // A full-line comment between the branches does not count as the start of the operand's line.
      `const y = cond ? a :
  // fallback
          b;`
    ],

    invalid: [
      {
        code: `const x = cond ? a :
  b;`,
        output: `const x = cond ? a :
          b;`,
        errors: 1
      },
      {

        // The `:` goes under the `?`, not under the start of the expression.
        code: `const x = cond ? a
  : b;`,
        output: `const x = cond ? a
               : b;`,
        errors: 1
      },
      {

        // A bare array literal is pulled back to one indent level in from the expression's line.
        code: `const x = cond ? a :
          [ 1 ];`,
        output: `const x = cond ? a :
  [ 1 ];`,
        errors: 1
      },
      {
        code: `const x = cond
  ? a
  : b;`,
        output: `const x = cond
          ? a
          : b;`,
        errors: 2
      },
      {

        // Two independent misalignments in one chain are both fixed in a single pass.
        code: `const sum = a +
  b +
  c;`,
        output: `const sum = a +
            b +
            c;`,
        errors: 2
      },
      {

        // A parenthesized condition anchors on the parenthesis.
        code: `const y = ( a > b ) ? 1 :
  2;`,
        output: `const y = ( a > b ) ? 1 :
          2;`,
        errors: 1
      },
      {

        // A multi-line operand moves as a unit, so its interior keeps its relative layout.
        code: `const y = cond ?
  Math.max(
    a,
    b
  ) :
  a;`,
        output: `const y = cond ?
          Math.max(
            a,
            b
          ) :
          a;`,
        errors: 2
      },
      {

        // Lines inside a multi-line template literal are not touched, since that would change the string.
        code: 'const y = cond ? \'short\' :\n  `multi\nline`;',
        output: 'const y = cond ? \'short\' :\n          `multi\nline`;',
        errors: 1
      },
      {

        // The chain passes through call arguments and expression-bodied arrows.
        code: `const w = a + fn( ...[ 1 ].map( x => x +
  c ) );`,
        output: `const w = a + fn( ...[ 1 ].map( x => x +
          c ) );`,
        errors: 1
      },
      {

        // Over-indentation is pulled back, not just under-indentation pushed out.
        code: `const y = cond ? a :
                     b;`,
        output: `const y = cond ? a :
          b;`,
        errors: 1
      }
    ]
  } );
  assert.ok( true, 'RuleTester throws on any failure' );
} );

qunit.test( 'the fix reproduces the IDE formatter on the edge-case fixture', async assert => {
  const fixtures = path.join( __dirname, 'align-multiline-operands-fixtures' );
  const input = fs.readFileSync( path.join( fixtures, 'edge-cases.input.ts.txt' ), 'utf8' );
  const expected = fs.readFileSync( path.join( fixtures, 'edge-cases.expected.ts.txt' ), 'utf8' );

  const createLinter = fix => new ESLint( {
    cwd: fixtures,
    overrideConfigFile: true,
    fix: fix,
    overrideConfig: [ {
      files: [ '**/*.ts' ],
      languageOptions: languageOptions,
      plugins: { phet: { rules: { 'align-multiline-operands': alignMultilineOperands } } },
      rules: { 'phet/align-multiline-operands': 'error' }
    } ]
  } );

  // Fixing iterates until nothing changes, as lint --fix does, so nested chains that need more than one pass converge.
  const [ fixed ] = await createLinter( true ).lintText( input, { filePath: path.join( fixtures, 'edge-cases.ts' ) } );
  assert.equal( fixed.fatalErrorCount, 0, 'the fixture parses' );
  assert.equal( fixed.output, expected, 'the fixed fixture is byte-identical to the IDE-formatted expectation' );
  assert.equal( fixed.messages.length, 0, 'nothing is left unfixed' );

  const [ checked ] = await createLinter( false ).lintText( expected, { filePath: path.join( fixtures, 'edge-cases.ts' ) } );
  assert.equal( checked.fatalErrorCount, 0, 'the expectation parses' );
  assert.deepEqual( checked.messages.map( message => `${message.line}: ${message.message}` ), [], 'the IDE-formatted expectation is reported clean' );
} );
