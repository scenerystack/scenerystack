// Copyright 2026, University of Colorado Boulder

/**
 * Aligns the continuation lines of a multi-line ternary, binary or logical expression with the expression's first
 * token, which is what PhET's IDE code style (phet-info/ide/idea/phet-idea-codestyle.xml) does through its
 * ALIGN_MULTILINE_TERNARY_OPERATION and ALIGN_MULTILINE_BINARY_OPERATION settings. Reformatting in the IDE is the
 * only other way to get this layout, so this rule exists for code written where no IDE runs, such as an autonomous
 * design-lab sandbox, and it is autofixable so lint --fix brings a file to the same shape the IDE would.
 *
 * The behavior was derived empirically by running the IDE's command-line formatter with the PhET scheme over a
 * fixture of edge cases, and matches it as follows:
 *
 *   const label = other === 'a' ? 'apple' :
 *                 other === 'b' ? 'banana' :
 *                 'cherry';
 *
 *   const sum = first +
 *               second +
 *               third;
 *
 *   const x = cond
 *             ? a
 *             : b;
 *
 * - A continuation line is one that begins with either the operator (`?`, `:`, `+`, `&&`, ...) or the operand that
 *   follows the operator. Its first token is moved to the column of the enclosing expression's first token, which
 *   includes a leading parenthesis when the condition or left operand is parenthesized. The one operator that aligns
 *   differently is a `:` that begins its line: it goes under its `?`, wherever that is, so `cond ? a` followed by
 *   `: b` on the next line has the `:` under the `?` rather than under `cond`.
 * - Binary and logical operators chain: `0.2 + ( a - b ) * 0.8 /` followed by a continuation aligns with `0.2`, the
 *   start of the outermost binary or logical expression the operator belongs to, not with the start of the `/`
 *   operand's own subexpression. The chain continues outward through member accesses, spread, unary operators,
 *   expression-bodied arrow functions and the branches of a ternary, and is cut by array and object literals, each
 *   of which starts a new chain.
 * - Parentheses, a call's or `new` expression's argument list and a template literal's embedded expression are
 *   boundaries the chain crosses only when the chain outside has the same operator as the chain inside:
 *   `a + fn( b +` and `a + ( b +` align their continuations with `a`, but `a && fn( b ||`, `a + ( b -` and
 *   `a + fn( b *` align theirs with `b`. What is compared is the operator at the root of each chain, so
 *   `a + fn( b * c +` still aligns with `a`, and the comparison repeats across nested boundaries. When the chain
 *   does cross, the inner chain's own first line is pulled to the same column if it begins a line, so `p && gn(`
 *   followed by `q &&` and `r` on their own lines has `q` and `r` both aligned with `p`.
 * - When the operand spans several lines, every line it occupies is shifted by the same amount, so the relative layout
 *   inside a call, object literal or nested ternary is preserved. Lines that lie inside a multi-line template literal
 *   are left alone, since moving them would change the string.
 * - A bare array or object literal that begins a continuation line is not aligned with the expression. It is
 *   indented one level (two spaces) in from the line on which its expression begins, so `cond ? a :` followed by
 *   `[ 1 ]` on the next line indents the array two spaces past the `cond` line's indentation, and in a nested
 *   ternary chain two spaces past the line of the inner ternary. A literal that is the object of a member access or
 *   call, such as `[ 1 ].map( f )`, aligns like any other operand.
 *
 * One IDE behavior is deliberately not reproduced, because it only arises when an operand that does NOT begin a line
 * spans several lines (e.g. `cond ? Math.max(` with the arguments on following lines): the IDE re-indents the interior
 * of such an operand relative to the operand's own start column. That shape is rare in practice and is better avoided
 * than emulated.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

module.exports = {
  meta: {
    type: 'layout',
    docs: {
      description: 'Align the continuation lines of a multi-line ternary, binary or logical expression with the expression\'s first token, matching the PhET IDE code style.',
      category: 'Stylistic Issues',
      recommended: false
    },
    fixable: 'whitespace',
    schema: [] // no options
  },
  create: function( context ) {
    const sourceCode = context.sourceCode;

    // The code style's ordinary indent, which a bare array or object literal operand is indented by.
    const INDENT_SIZE = 2;

    /**
     * Whether nothing but whitespace precedes the token on its line. A comment that ends on an earlier line does not
     * count, so an operand that follows a full-line comment still begins its line.
     *
     * @param {Object} token
     * @returns {boolean}
     */
    const beginsItsLine = token => {
      const before = sourceCode.getTokenBefore( token, { includeComments: true } );
      return !before || before.loc.end.line < token.loc.start.line;
    };

    /**
     * Finds the operator token that follows a node. The closing parentheses of a parenthesized node sit between the
     * node's last token and the operator, and are skipped.
     *
     * @param {Object} precedingNode - the condition (for `?`), the consequent (for `:`) or the left operand
     * @param {string} operator - the operator's text
     * @returns {Object|null} the operator token, or null if the next token is not that operator
     */
    const findOperator = ( precedingNode, operator ) => {
      let token = sourceCode.getTokenAfter( precedingNode );
      while ( token && token.value === ')' ) {
        token = sourceCode.getTokenAfter( token );
      }
      return token && token.value === operator ? token : null;
    };

    /**
     * The last token of an operand, including the closing parentheses of a parenthesized operand. Those are matched
     * by counting the opening parentheses between the operator and the operand's own first token, which all belong
     * to the operand.
     *
     * @param {Object} operatorToken - the operator that immediately precedes the operand
     * @param {Object} operand
     * @returns {Object}
     */
    const operandEndToken = ( operatorToken, operand ) => {
      let openParens = 0;
      let token = sourceCode.getTokenAfter( operatorToken );
      while ( token && token.value === '(' && token.range[ 0 ] < operand.range[ 0 ] ) {
        openParens++;
        token = sourceCode.getTokenAfter( token );
      }
      let end = sourceCode.getLastToken( operand );
      for ( let i = 0; i < openParens; i++ ) {
        end = sourceCode.getTokenAfter( end );
      }
      return end;
    };

    /**
     * Whether the node is wrapped in its own parentheses, as opposed to the parentheses of an enclosing call. A first
     * argument is preceded by the call's own opening parenthesis, so for it a second opening parenthesis must precede
     * that one.
     *
     * @param {Object} node
     * @returns {boolean}
     */
    const isParenthesized = node => {
      const before = sourceCode.getTokenBefore( node );
      const after = sourceCode.getTokenAfter( node );
      if ( !before || before.value !== '(' || !after || after.value !== ')' ) {
        return false;
      }
      const parent = node.parent;
      if ( parent && ( parent.type === 'CallExpression' || parent.type === 'NewExpression' ) && parent.arguments[ 0 ] === node ) {
        const beforeBefore = sourceCode.getTokenBefore( before );
        return !!beforeBefore && beforeBefore.value === '(';
      }
      return true;
    };

    // Node types the IDE's binary-operation alignment passes through on its way outward. Anything else, including a
    // statement or an array or object literal, ends the chain.
    const CHAIN_TRANSPARENT_TYPES = new Set( [
      'BinaryExpression', 'LogicalExpression', 'CallExpression', 'NewExpression', 'MemberExpression', 'ChainExpression',
      'SpreadElement', 'ArrowFunctionExpression', 'UnaryExpression', 'AwaitExpression', 'TSAsExpression',
      'TSNonNullExpression', 'TSTypeAssertion', 'TSSatisfiesExpression', 'ConditionalExpression', 'TemplateLiteral'
    ] );

    const isBinaryOrLogical = node => node.type === 'BinaryExpression' || node.type === 'LogicalExpression';

    /**
     * Whether the node is one of the arguments of a call or `new` expression, as opposed to its callee.
     *
     * @param {Object} node
     * @returns {boolean}
     */
    const isArgument = node => {
      const parent = node.parent;
      return !!parent && ( parent.type === 'CallExpression' || parent.type === 'NewExpression' ) && parent.arguments.includes( node );
    };

    /**
     * Whether stepping from the node to its parent crosses a boundary the IDE carries an alignment across only when
     * the operator chains on both sides have the same operator: the node's own parentheses, the edge of a call's or
     * `new` expression's argument list, or the braces of a template literal's embedded expression.
     *
     * @param {Object} node
     * @returns {boolean}
     */
    const isBoundary = node => isParenthesized( node ) || isArgument( node ) || node.parent.type === 'TemplateLiteral';

    /**
     * Walks upward from a node through chain-transparent ancestors, stopping at a boundary. Returns the outermost
     * binary or logical expression met on the way, or null if there was none, together with the node at which the
     * walk stopped, or null if it ran to the end of the chain.
     *
     * @param {Object} node
     * @returns {{ root: Object|null, boundary: Object|null }}
     */
    const walkSegment = node => {
      let root = isBinaryOrLogical( node ) ? node : null;
      let current = node;
      while ( current.parent && CHAIN_TRANSPARENT_TYPES.has( current.parent.type ) ) {
        if ( isBoundary( current ) ) {
          return { root: root, boundary: current };
        }
        current = current.parent;
        if ( isBinaryOrLogical( current ) ) {
          root = current;
        }
      }
      return { root: root, boundary: null };
    };

    /**
     * The expression whose first token a binary or logical continuation aligns with: the outermost binary or logical
     * ancestor reachable through chain-transparent nodes. Within one segment, between boundaries, every operator
     * chains outward, so `a + b *` followed by a continuation aligns with `a`. The IDE carries the alignment across a
     * boundary (parentheses, a call's argument list, a template literal's embedded expression) only when the chain
     * outside has the same operator as the chain inside, so `a + fn( b +` and `a + ( b +` align their continuations
     * with `a` while `a && fn( b ||` and `a + ( b -` align theirs with `b`. The comparison is between the roots of the
     * two chains, and repeats across nested boundaries.
     *
     * @param {Object} node - a binary or logical expression
     * @returns {Object}
     */
    const chainRoot = node => {
      let segment = walkSegment( node );
      let root = segment.root;
      while ( segment.boundary ) {
        const outer = walkSegment( segment.boundary.parent );

        // A segment with no operator of its own, such as a bare call wrapping another, is passed through.
        if ( outer.root && outer.root.operator !== root.operator ) {
          break;
        }
        root = outer.root || root;
        segment = outer;
      }
      return root;
    };

    /**
     * The lines whose leading whitespace lies inside a multi-line template literal, and so must not be re-indented.
     *
     * @param {Object} node - the expression whose tokens are searched
     * @returns {Set<number>} 1-based line numbers
     */
    const templateInteriorLines = node => {
      const lines = new Set();
      for ( const token of sourceCode.getTokens( node ) ) {
        if ( token.type === 'Template' && token.loc.end.line > token.loc.start.line ) {
          for ( let line = token.loc.start.line + 1; line <= token.loc.end.line; line++ ) {
            lines.add( line );
          }
        }
      }
      return lines;
    };

    /**
     * Checks one operand of a multi-line expression and reports it when the line it begins is not aligned with the
     * expression's first token.
     *
     * @param {Object} anchor - the expression whose first token sets the column: the ternary itself, or the root of
     *                          a binary/logical operator chain
     * @param {Object} operatorToken - the `?`, `:` or binary operator token that precedes the operand
     * @param {Object} operand - the operand node that follows the operator
     * @param {string} description - how the operand is named in a message, e.g. 'The alternate branch of a ternary'
     * @param {number|null} operatorTargetColumn - when the operator itself begins the line, the column it aligns to
     *                                              instead of the expression's first token: for a `:`, the column its
     *                                              `?` occupies, or will occupy once its own alignment is fixed
     */
    const checkOperand = ( anchor, operatorToken, operand, description, operatorTargetColumn ) => {

      // The token that begins a continuation line: the operator when the line starts with it, otherwise the operand.
      const operandFirstToken = sourceCode.getTokenAfter( operatorToken );
      const lead = beginsItsLine( operatorToken ) ? operatorToken :
                   operandFirstToken && beginsItsLine( operandFirstToken ) ? operandFirstToken :
                   null;
      if ( !lead ) {
        return;
      }

      const anchorToken = sourceCode.getFirstToken( anchor );
      let targetColumn;
      let target;
      if ( lead === operatorToken && operatorTargetColumn !== null ) {
        targetColumn = operatorTargetColumn;
        target = 'its `?`';
      }
      else if ( lead === operandFirstToken && ( lead.value === '[' || lead.value === '{' ) &&
                ( operand.type === 'ArrayExpression' || operand.type === 'ObjectExpression' ) ) {

        // A bare array or object literal that begins a line is not aligned with the expression; it sits one indent
        // level in from the line on which the expression begins, so its interior can be laid out as a block. The
        // bracket must be the line's first token: a parenthesized literal is an ordinary operand.
        const anchorLineText = sourceCode.lines[ anchorToken.loc.start.line - 1 ];
        targetColumn = anchorLineText.length - anchorLineText.trimStart().length + INDENT_SIZE;
        target = 'one indent level in from the line the expression starts on';
      }
      else {
        targetColumn = anchorToken.loc.start.column;
        target = 'the start of the expression';
      }

      const delta = targetColumn - lead.loc.start.column;
      if ( delta === 0 ) {
        return;
      }

      context.report( {
        node: lead,
        message: `${description} should align with ${target}: expected column ${targetColumn + 1}, found column ${lead.loc.start.column + 1}.`,
        fix: shiftLines( lead.loc.start.line, operandEndToken( operatorToken, operand ).loc.end.line, delta, templateInteriorLines( anchor ) )
      } );
    };

    /**
     * Checks the first line of a chain that continues an enclosing chain across a call's argument list. The IDE pulls
     * that line to the enclosing chain's column along with the continuations, so `p && gn(` followed by `q &&` on its
     * own line has `q` aligned with `p`. Every line of the first operand moves by the same amount.
     *
     * @param {Object} anchor - the root of the enclosing chain
     * @param {Object} node - the binary or logical expression that begins the inner chain
     * @param {Object} operatorToken - the node's operator token
     */
    const checkChainStart = ( anchor, node, operatorToken ) => {
      const first = sourceCode.getFirstToken( node );
      if ( !beginsItsLine( first ) ) {
        return;
      }
      const targetColumn = sourceCode.getFirstToken( anchor ).loc.start.column;
      const delta = targetColumn - first.loc.start.column;
      if ( delta === 0 ) {
        return;
      }
      context.report( {
        node: first,
        message: `The start of a ${node.operator} chain that continues an enclosing ${anchor.operator} chain should align with that chain: expected column ${targetColumn + 1}, found column ${first.loc.start.column + 1}.`,
        fix: shiftLines( first.loc.start.line, sourceCode.getTokenBefore( operatorToken ).loc.end.line, delta, templateInteriorLines( anchor ) )
      } );
    };

    /**
     * A fixer that moves the indentation of every line in a range by the same amount, leaving blank lines and the
     * interior of multi-line template literals alone.
     *
     * @param {number} firstLine - 1-based, inclusive
     * @param {number} lastLine - 1-based, inclusive
     * @param {number} delta - columns to move by, negative to pull back
     * @param {Set<number>} excludedLines - lines whose leading whitespace must not change
     * @returns {function(Object): Object[]}
     */
    const shiftLines = ( firstLine, lastLine, delta, excludedLines ) => fixer => {
      const fixes = [];
      for ( let line = firstLine; line <= lastLine; line++ ) {
        if ( excludedLines.has( line ) ) {
          continue;
        }
        const text = sourceCode.lines[ line - 1 ];
        const currentIndent = text.length - text.trimStart().length;

        // A blank line has no indentation to move.
        if ( currentIndent === text.length ) {
          continue;
        }
        const lineStart = sourceCode.getIndexFromLoc( { line: line, column: 0 } );
        const newIndent = Math.max( 0, currentIndent + delta );
        fixes.push( fixer.replaceTextRange( [ lineStart, lineStart + currentIndent ], ' '.repeat( newIndent ) ) );
      }
      return fixes;
    };

    return {
      ConditionalExpression( node ) {
        if ( node.loc.start.line === node.loc.end.line ) {
          return;
        }
        const question = findOperator( node.test, '?' );
        const colon = findOperator( node.consequent, ':' );
        if ( !question || !colon ) {
          return;
        }
        checkOperand( node, question, node.consequent, 'The consequent branch of a multi-line ternary', null );

        // A `:` that begins its line goes under the `?`, at the column the `?` will have after its own alignment.
        const questionColumn = beginsItsLine( question ) ? sourceCode.getFirstToken( node ).loc.start.column : question.loc.start.column;
        checkOperand( node, colon, node.alternate, 'The alternate branch of a multi-line ternary', questionColumn );
      },

      'BinaryExpression, LogicalExpression'( node ) {
        const operator = findOperator( node.left, node.operator );
        if ( !operator ) {
          return;
        }
        const root = chainRoot( node );

        // The outermost expression of a chain that continues an enclosing chain across a call's argument list has its
        // own first line aligned too, whether or not it spans several lines itself.
        if ( root !== node && walkSegment( node ).root === node ) {
          checkChainStart( root, node, operator );
        }
        if ( node.loc.start.line === node.loc.end.line ) {
          return;
        }
        checkOperand( root, operator, node.right, `The right operand of a multi-line ${node.operator} expression`, null );
      }
    };
  }
};
