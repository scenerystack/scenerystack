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
 *   includes a leading parenthesis when the condition or left operand is parenthesized.
 * - Binary and logical operators chain: `0.2 + ( a - b ) * 0.8 /` followed by a continuation aligns with `0.2`, the
 *   start of the outermost binary or logical expression the operator belongs to, not with the start of the `/`
 *   operand's own subexpression. The chain continues outward through call arguments, member accesses, `new`, spread,
 *   unary operators and expression-bodied arrow functions (so `a + fn( b +` aligns its continuation with `a`), and is
 *   cut by parentheses, array and object literals, template literals and ternaries, each of which starts a new chain.
 * - When the operand spans several lines, every line it occupies is shifted by the same amount, so the relative layout
 *   inside a call, object literal or nested ternary is preserved. Lines that lie inside a multi-line template literal
 *   are left alone, since moving them would change the string.
 * - A continuation line that begins with `{` or `[` (an object or array literal) is left where it is; the IDE keeps
 *   those at the ordinary continuation indent instead of aligning them.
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
    // statement, an array or object literal, a template literal or a ternary, ends the chain.
    const CHAIN_TRANSPARENT_TYPES = new Set( [
      'BinaryExpression', 'LogicalExpression', 'CallExpression', 'NewExpression', 'MemberExpression', 'ChainExpression',
      'SpreadElement', 'ArrowFunctionExpression', 'UnaryExpression', 'AwaitExpression', 'TSAsExpression',
      'TSNonNullExpression', 'TSTypeAssertion', 'TSSatisfiesExpression'
    ] );

    /**
     * The expression whose first token a binary or logical continuation aligns with: the outermost binary or logical
     * ancestor reachable through chain-transparent nodes without crossing parentheses.
     *
     * @param {Object} node - a binary or logical expression
     * @returns {Object}
     */
    const chainRoot = node => {
      let root = node;
      let current = node;
      while ( current.parent && CHAIN_TRANSPARENT_TYPES.has( current.parent.type ) && !isParenthesized( current ) ) {
        current = current.parent;
        if ( current.type === 'BinaryExpression' || current.type === 'LogicalExpression' ) {
          root = current;
        }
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
     */
    const checkOperand = ( anchor, operatorToken, operand, description ) => {

      // The token that begins a continuation line: the operator when the line starts with it, otherwise the operand.
      const operandFirstToken = sourceCode.getTokenAfter( operatorToken );
      const lead = beginsItsLine( operatorToken ) ? operatorToken :
                   operandFirstToken && beginsItsLine( operandFirstToken ) ? operandFirstToken :
                   null;
      if ( !lead ) {
        return;
      }

      // The IDE keeps an object or array literal that begins a line at the ordinary continuation indent.
      if ( lead.value === '{' || lead.value === '[' ) {
        return;
      }

      const targetColumn = sourceCode.getFirstToken( anchor ).loc.start.column;
      const delta = targetColumn - lead.loc.start.column;
      if ( delta === 0 ) {
        return;
      }

      const excludedLines = templateInteriorLines( anchor );
      const firstLine = lead.loc.start.line;
      const lastLine = operandEndToken( operatorToken, operand ).loc.end.line;

      context.report( {
        node: lead,
        message: `${description} should align with the start of the expression: expected column ${targetColumn + 1}, found column ${lead.loc.start.column + 1}.`,
        fix: fixer => {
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
        }
      } );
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
        checkOperand( node, question, node.consequent, 'The consequent branch of a multi-line ternary' );
        checkOperand( node, colon, node.alternate, 'The alternate branch of a multi-line ternary' );
      },

      'BinaryExpression, LogicalExpression'( node ) {
        if ( node.loc.start.line === node.loc.end.line ) {
          return;
        }
        const operator = findOperator( node.left, node.operator );
        if ( !operator ) {
          return;
        }
        checkOperand( chainRoot( node ), operator, node.right, `The right operand of a multi-line ${node.operator} expression` );
      }
    };
  }
};
