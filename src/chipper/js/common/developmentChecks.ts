// Copyright 2026, University of Colorado Boulder

/**
 * The one rule for development-only checks, shared by the sim build (webpack) and the scenerystack package build.
 *
 * A development-only check is code that runs only while a development flag is on. The flags are the globals `assert`
 * and `assertSlow` (a package build adds `sceneryLog`). Code is guarded by a flag when it is:
 *
 * - the rest of an `&&` chain after a flag, as in `assert && assert( x )` or `a && assert && check()`;
 * - an `if` whose condition is a flag or such a chain, as in `if ( assert ) { ... }`;
 * - a call to `affirm` or `affirmCallback`, which counts as guarded by `assert` without writing the guard;
 * - `isAffirmEnabled()`, which counts as the `assert` flag itself.
 *
 * `affirm` and its relatives are recognised from the syntax tree by the binding a file imports from affirm.js, never
 * by how a call is formatted.
 *
 * A production build defines every flag as false and removes what that makes dead. There are two ways to do that,
 * because a sim is bundled and minified while the package ships one file per module:
 *
 * - guardDevelopmentChecks writes the implied guards out (`affirm( x )` becomes `assert && affirm( x )`). The sim build
 *   runs it on each module, and later the minifier defines `assert` as false (minify.ts) for the production output
 *   only, which removes the guarded code. The debug output keeps the checks.
 * - stripDevelopmentChecks removes the guarded code from the text. The package build runs it on its production files.
 *
 * findDevelopmentChecks reports what is left, for a build to fail on.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import typescript from 'typescript';

// The flags that every build knows.
export const DEVELOPMENT_FLAGS = [ 'assert', 'assertSlow' ];

// What a file can import from affirm.js that is a development-only check: `check` names are called to make a check,
// `flag` names are called to read the `assert` flag.
type AffirmRole = 'check' | 'flag';
const AFFIRM_EXPORTS: Record<string, AffirmRole> = {
  default: 'check',
  affirmCallback: 'check',
  isAffirmEnabled: 'flag'
};
const AFFIRM_MODULE = /(^|\/)affirm(\.js|\.ts)?$/;

type Edit = { start: number; end: number; text: string };

export type DevelopmentCheck = { line: number; text: string };

export type StripOptions = {

  // The flags to treat as false. Defaults to DEVELOPMENT_FLAGS.
  flags?: string[];

  // Whether to remove calls to affirm and its relatives. Turn this off for TypeScript source that is still to be type
  // checked, since removing `affirm( x )` removes the narrowing of x. Defaults to true.
  affirm?: boolean;
};

const parse = ( source: string, fileName: string ): typescript.SourceFile => {
  return typescript.createSourceFile( fileName, source, typescript.ScriptTarget.ESNext, true );
};

/**
 * The local names a file gives to the development-only parts of affirm.js.
 */
const getAffirmBindings = ( sourceFile: typescript.SourceFile ): Map<string, AffirmRole> => {
  const bindings = new Map<string, AffirmRole>();

  for ( const statement of sourceFile.statements ) {
    if ( typescript.isImportDeclaration( statement ) &&
         typescript.isStringLiteral( statement.moduleSpecifier ) &&
         AFFIRM_MODULE.test( statement.moduleSpecifier.text ) &&
         statement.importClause ) {

      const importClause = statement.importClause;
      importClause.name && bindings.set( importClause.name.text, AFFIRM_EXPORTS.default );

      const namedBindings = importClause.namedBindings;
      if ( namedBindings && typescript.isNamespaceImport( namedBindings ) ) {
        throw new Error( `${sourceFile.fileName}: import affirm by name, not as a namespace, so that builds can find its calls` );
      }
      namedBindings && namedBindings.elements.forEach( element => {
        const role = AFFIRM_EXPORTS[ ( element.propertyName || element.name ).text ];
        role && bindings.set( element.name.text, role );
      } );
    }
  }
  return bindings;
};

/**
 * Whether an identifier reads a variable, as opposed to naming a property, a declaration or an import.
 */
const isReference = ( node: typescript.Identifier ): boolean => {
  const parent = node.parent;
  if ( typescript.isPropertyAccessExpression( parent ) ) {
    return parent.expression === node;
  }
  if ( typescript.isBindingElement( parent ) ) {
    return parent.initializer === node;
  }
  if ( typescript.isPropertyAssignment( parent ) ) {
    return parent.initializer === node;
  }
  if ( typescript.isImportClause( parent ) || typescript.isImportSpecifier( parent ) || typescript.isNamespaceImport( parent ) ||
       typescript.isExportSpecifier( parent ) || typescript.isQualifiedName( parent ) || typescript.isLabeledStatement( parent ) || typescript.isBreakOrContinueStatement( parent ) ||
       typescript.isTypeNode( parent ) || typescript.isTypeElement( parent ) || typescript.isJsxAttribute( parent ) ) {
    return false;
  }

  // Declarations: variables, parameters, functions, classes, methods, properties, enum members and the like
  return !( 'name' in parent && ( parent as typescript.NamedDeclaration ).name === node && !typescript.isShorthandPropertyAssignment( parent ) );
};

/**
 * The names a file declares for itself, which are therefore not the global flags of the same name.
 */
const getDeclaredNames = ( sourceFile: typescript.SourceFile ): Set<string> => {
  const names = new Set<string>();
  const visit = ( node: typescript.Node ): void => {
    if ( typescript.isIdentifier( node ) ) {
      const parent = node.parent;
      const isDeclaration = typescript.isImportClause( parent ) || typescript.isImportSpecifier( parent ) || typescript.isNamespaceImport( parent ) ||
                            ( ( typescript.isVariableDeclaration( parent ) || typescript.isParameter( parent ) || typescript.isBindingElement( parent ) ||
                                typescript.isFunctionDeclaration( parent ) || typescript.isFunctionExpression( parent ) ||
                                typescript.isClassDeclaration( parent ) ) && parent.name === node );
      isDeclaration && names.add( node.text );
    }
    typescript.forEachChild( node, visit );
  };
  visit( sourceFile );
  return names;
};

const skipParentheses = ( node: typescript.Node ): typescript.Node => {
  return typescript.isParenthesizedExpression( node ) ? skipParentheses( node.expression ) : node;
};

const isAndExpression = ( node: typescript.Node ): node is typescript.BinaryExpression => {
  return typescript.isBinaryExpression( node ) && node.operatorToken.kind === typescript.SyntaxKind.AmpersandAmpersandToken;
};

/**
 * The operands of `a && b && c`, in order.
 */
const getAndOperands = ( node: typescript.BinaryExpression ): typescript.Expression[] => {
  return [ ...( isAndExpression( node.left ) ? getAndOperands( node.left ) : [ node.left ] ), node.right ];
};

/**
 * Whether a statement stands where the grammar needs exactly one statement, such as the body of an `if` without braces.
 */
const isEmbeddedStatement = ( node: typescript.Node ): boolean => {
  const parent = node.parent;
  return !( typescript.isBlock( parent ) || typescript.isSourceFile( parent ) || typescript.isModuleBlock( parent ) || typescript.isCaseOrDefaultClause( parent ) );
};

/**
 * Applies edits that keep every character where it was: what is removed becomes spaces, line breaks stay, and the
 * replacement text goes at the start. Source maps made before or after therefore still fit.
 */
const applySameLengthEdits = ( source: string, edits: Edit[], fileName: string ): string => {
  edits.sort( ( a, b ) => b.start - a.start );
  for ( const edit of edits ) {
    const removed = source.slice( edit.start, edit.end );
    const firstLineLength = removed.search( /[\r\n]/ ) === -1 ? removed.length : removed.search( /[\r\n]/ );
    if ( firstLineLength < edit.text.length ) {
      throw new Error( `${fileName}: cannot replace "${removed}" with "${edit.text}" and keep source map positions` );
    }
    source = source.slice( 0, edit.start ) + edit.text + removed.slice( edit.text.length ).replace( /[^\r\n]/g, ' ' ) + source.slice( edit.end );
  }
  return source;
};

/**
 * Shared by the three entry points: knows what a flag and a check are for one file.
 */
class FileChecks {
  public readonly sourceFile: typescript.SourceFile;
  public readonly affirmBindings: Map<string, AffirmRole>;

  public constructor( source: string, fileName: string, private readonly flags: string[] ) {
    this.sourceFile = parse( source, fileName );
    this.affirmBindings = getAffirmBindings( this.sourceFile );
  }

  private isAffirmCall( node: typescript.Node, role: AffirmRole ): node is typescript.CallExpression {
    return typescript.isCallExpression( node ) && typescript.isIdentifier( node.expression ) && this.affirmBindings.get( node.expression.text ) === role;
  }

  // `isAffirmEnabled()`
  public isFlagCall( node: typescript.Node ): node is typescript.CallExpression {
    return this.isAffirmCall( node, 'flag' );
  }

  // `affirm( ... )` or `affirmCallback( ... )`
  public isCheckCall( node: typescript.Node ): node is typescript.CallExpression {
    return this.isAffirmCall( node, 'check' );
  }

  // `assert`, `( assert )` or `isAffirmEnabled()`
  public isFlag( node: typescript.Node ): boolean {
    node = skipParentheses( node );
    return ( typescript.isIdentifier( node ) && this.flags.includes( node.text ) ) || this.isFlagCall( node );
  }

  // The index of the first flag among the operands of an `&&` chain, or -1
  public getFlagIndex( operands: typescript.Expression[] ): number {
    return operands.findIndex( operand => this.isFlag( operand ) );
  }

  // Whether an `if` with this condition never runs its body in production
  public isFlagCondition( condition: typescript.Expression ): boolean {
    const expression = skipParentheses( condition );
    return this.isFlag( expression ) || ( isAndExpression( expression ) && this.getFlagIndex( getAndOperands( expression ) ) !== -1 );
  }
}

/**
 * Removes the development-only checks from the text of a module, keeping the position of everything else.
 */
export const stripDevelopmentChecks = ( source: string, fileName: string, providedOptions?: StripOptions ): string => {
  const flags = providedOptions?.flags ?? DEVELOPMENT_FLAGS;
  const stripAffirm = providedOptions?.affirm ?? true;

  const checks = new FileChecks( source, fileName, flags );
  if ( !stripAffirm ) {
    checks.affirmBindings.clear();
  }
  const sourceFile = checks.sourceFile;
  const declaredNames = getDeclaredNames( sourceFile );
  const edits: Edit[] = [];

  // A comment that silences a type error on the check has to go with it, or it would have nothing to silence.
  const getRemovalStart = ( node: typescript.Node ): number => {
    return /@ts-expect-error|@ts-ignore/.test( source.slice( node.getFullStart(), node.getStart() ) ) ? node.getFullStart() : node.getStart();
  };

  // Removes an expression whose value is never truthy in production.
  const removeExpression = ( node: typescript.Node, value: string ): void => {
    const parent = node.parent;
    if ( typescript.isExpressionStatement( parent ) ) {

      // Leave an empty statement where the grammar needs a statement
      const hasSemicolon = source.slice( parent.getStart(), parent.getEnd() ).endsWith( ';' );
      edits.push( {
        start: getRemovalStart( parent ),
        end: hasSemicolon ? node.getEnd() : parent.getEnd(),
        text: !hasSemicolon && isEmbeddedStatement( parent ) ? ';' : ''
      } );
    }
    else {
      edits.push( { start: node.getStart(), end: node.getEnd(), text: value } );
    }
  };

  const visit = ( node: typescript.Node ): void => {

    // if ( assert ) { ... }
    if ( typescript.isIfStatement( node ) && checks.isFlagCondition( node.expression ) ) {
      if ( node.elseStatement ) {

        // Only the else branch can run, so it takes the place of the whole statement.
        edits.push( { start: getRemovalStart( node ), end: node.elseStatement.getStart(), text: '' } );
        visit( node.elseStatement );
      }
      else {
        edits.push( { start: getRemovalStart( node ), end: node.getEnd(), text: isEmbeddedStatement( node ) ? ';' : '' } );
      }
      return;
    }

    // assert && something, or something && assert && somethingElse
    if ( isAndExpression( node ) ) {
      const operands = getAndOperands( node );
      const flagIndex = checks.getFlagIndex( operands );
      if ( flagIndex === 0 ) {
        removeExpression( node, 'false' );
        return;
      }
      else if ( flagIndex > 0 ) {

        // What comes before the flag still runs
        edits.push( { start: operands[ flagIndex ].getStart(), end: node.getEnd(), text: 'false' } );
        operands.slice( 0, flagIndex ).forEach( visit );
        return;
      }
    }

    // affirm( ... )
    if ( checks.isCheckCall( node ) ) {
      removeExpression( node, 'void 0' );
      return;
    }

    // isAffirmEnabled() outside of a guard
    if ( checks.isFlagCall( node ) ) {
      edits.push( { start: node.getStart(), end: node.getEnd(), text: 'false' } );
      return;
    }

    // A flag that is read in some other way, such as `!assert` or `assert ? a : b`. The names are globals, so a file
    // that declares one of them means something else by it.
    if ( typescript.isIdentifier( node ) && flags.includes( node.text ) && !declaredNames.has( node.text ) && isReference( node ) &&
         !typescript.isShorthandPropertyAssignment( node.parent ) && !typescript.isTypeOfExpression( node.parent ) &&
         !( typescript.isBinaryExpression( node.parent ) && node.parent.left === node && node.parent.operatorToken.kind === typescript.SyntaxKind.EqualsToken ) ) {
      edits.push( { start: node.getStart(), end: node.getEnd(), text: 'false' } );
      return;
    }

    typescript.forEachChild( node, visit );
  };
  visit( sourceFile );

  return applySameLengthEdits( source, edits, fileName );
};

/**
 * Writes out the `assert` guard that calls to affirm and its relatives imply, so that whatever later defines `assert`
 * as false removes them: `affirm( x )` becomes `assert && affirm( x )`, and `isAffirmEnabled()` becomes
 * `( !!assert && isAffirmEnabled() )`. For browser code only, where `assert` is always declared.
 */
export const guardDevelopmentChecks = ( source: string, fileName: string ): string => {

  // Nothing to do in a file that does not mention the module, which is most of them. This only saves the parse: the
  // decision is made from the imports below.
  if ( !source.includes( 'affirm' ) ) {
    return source;
  }

  const checks = new FileChecks( source, fileName, DEVELOPMENT_FLAGS );
  if ( checks.affirmBindings.size === 0 ) {
    return source;
  }

  const edits: Edit[] = [];

  const visit = ( node: typescript.Node ): void => {
    if ( checks.isCheckCall( node ) ) {
      const text = `assert && ${node.getText()}`;
      edits.push( { start: node.getStart(), end: node.getEnd(), text: typescript.isExpressionStatement( node.parent ) ? text : `( ${text} )` } );

      // The arguments are inside the guard, so they need none of their own
      return;
    }
    if ( checks.isFlagCall( node ) ) {
      edits.push( { start: node.getStart(), end: node.getEnd(), text: `( !!assert && ${node.getText()} )` } );
      return;
    }
    if ( typescript.isIdentifier( node ) && checks.affirmBindings.has( node.text ) && isReference( node ) ) {
      const position = checks.sourceFile.getLineAndCharacterOfPosition( node.getStart() );
      throw new Error( `${fileName}:${position.line + 1}: ${node.text} must be called directly, so that production builds can remove it` );
    }
    typescript.forEachChild( node, visit );
  };
  visit( checks.sourceFile );

  edits.sort( ( a, b ) => b.start - a.start );
  for ( const edit of edits ) {
    source = source.slice( 0, edit.start ) + edit.text + source.slice( edit.end );
  }
  return source;
};

/**
 * Lists the development-only checks in the text of a module: every read of a flag the file does not declare itself, and
 * every use of affirm and its relatives. Production output should have none.
 */
export const findDevelopmentChecks = ( source: string, fileName: string, flags = DEVELOPMENT_FLAGS ): DevelopmentCheck[] => {
  const checks = new FileChecks( source, fileName, flags );
  const declaredNames = getDeclaredNames( checks.sourceFile );
  const found: DevelopmentCheck[] = [];

  const visit = ( node: typescript.Node ): void => {
    if ( typescript.isIdentifier( node ) && isReference( node ) &&
         ( checks.affirmBindings.has( node.text ) || ( flags.includes( node.text ) && !declaredNames.has( node.text ) ) ) ) {
      const line = checks.sourceFile.getLineAndCharacterOfPosition( node.getStart() ).line;
      found.push( { line: line + 1, text: source.split( /\r?\n/ )[ line ].trim() } );
    }
    typescript.forEachChild( node, visit );
  };
  visit( checks.sourceFile );
  return found;
};
