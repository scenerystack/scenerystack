// Copyright 2025-2026, University of Colorado Boulder

/**
 * An entry point for the Fluent library. In the browser-and-node directory, it lets Fluent be used by
 * both simulation code and during the grunt modulify process. Fluent comes from the
 * @fluent/bundle and @fluent/syntax npm packages.
 *
 * @author Jesse Greenberg (PhET Interactive Simulations)
 */

import IntentionalAny from '../../../phet-core/js/types/IntentionalAny.js';
import { FluentBundle, FluentResource } from '@fluent/bundle';
import { Entry, FluentParser, Message, Pattern as SyntaxPattern, Resource, Visitor } from '@fluent/syntax';

class FluentLibrary {

  /**
   * Indent all lines after the first so multiline strings are valid FTL.
   */
  public static formatMultilineForFtl( value: string ): string {
    return value.replace( /\n/g, '\n ' );
  }

  /**
   * Gets all message keys (excluding terms) from a Fluent file string. This exists in
   * FluentLibrary (instead of FluentUtils) because it needs to be used outside of simulation
   * code.
   */
  public static getFluentMessageKeys( fluentFileString: string ): string[] {
    const parser = new FluentParser();
    const resource = parser.parse( fluentFileString );

    const keys = resource.body
      .filter( entry => entry.type === 'Message' )
      .map( entry => entry.id.name );

    return keys;
  }

  /**
   * Verify syntax in the fluent file. Right now it checks for:
   *   - Message keys should use camelCase instead of dashes.
   *   - All terms used in the file should be defined.
   *   - All selectors must have a default case.
   *   - Terms are not allowed to use placeables because terms used in placeables cannot take forwarded variables.
   *      - This is PhET specific and was added because it an easy programming mistake to assume that terms with
   *      placeables can be used like messages. This can be relaxed if needed in the future.
   */
  public static verifyFluentFile( fluentFileString: string ): void {
    FluentLibrary.verifyFluentResource( new FluentParser().parse( fluentFileString ) );
  }

  /**
   * The checks of verifyFluentFile, for a caller that has already parsed the file and also uses the parsed resource.
   */
  public static verifyFluentResource( resource: Resource ): void {

    // Collect all message keys. None of them should contain dashes.
    const messages = resource.body.filter( entry => entry.type === 'Message' ).map( entry => entry.id.name );
    const messagesWithDashes = messages.filter( key => key.includes( '-' ) );
    if ( messagesWithDashes.length > 0 ) {
      const messagesWithDashesFormatted = messagesWithDashes.join( ', ' );
      throw new Error( `Message keys should not contain dashes: [ ${messagesWithDashesFormatted} ]` );
    }

    // Collect all defined term keys from the AST.
    const termKeys = resource.body
      .filter( entry => entry.type === 'Term' )
      .map( entry => entry.id.name );

    const collector = new FluentVisitor();
    collector.visit( resource );

    // Identify used terms that are not defined
    const undefinedTerms = Array.from( collector.usedTermNames ).filter(
      term => !termKeys.includes( term )
    );

    if ( undefinedTerms.length > 0 ) {
      const undefinedTermsFormatted = undefinedTerms.join( ', ' );
      throw new Error( `These terms are not defined: [ ${undefinedTermsFormatted} ]` );
    }

    // Identify used messages that are not defined. A message can reference other messages or terms.
    const allDefinedKeys = [ ...messages, ...termKeys ];
    const undefinedMessages = Array.from( collector.usedMessageNames ).filter(
      messageKey => !allDefinedKeys.includes( messageKey )
    );

    if ( undefinedMessages.length > 0 ) {
      const undefinedMessagesFormatted = undefinedMessages.join( ', ' );
      throw new Error( `These messages are not defined: [ ${undefinedMessagesFormatted} ]` );
    }

    // In the PhET project, terms with placeables are prohibited since they can't accept forwarded variables.
    // Fluent allows this for translation flexibility (see: https://projectfluent.org/fluent/guide/terms.html),
    // but it can be misleading, causing developers to treat terms like messages. We enforce this check to prevent errors.
    Array.from( collector.declaredTerms ).forEach( ( term: IntentionalAny ) => {
      if ( term && term.value &&
           term.value.elements &&
           term.value.elements.some( ( element: IntentionalAny ) => element.type === 'Placeable' ) ) {
        throw new Error( `Terms with placeables are not allowed: -${term.id.name}. Use a Message instead.` );
      }
    } );

    // Other problems found by the collector.
    collector.foundJunk.forEach( ( junk: IntentionalAny ) => {

      const messages = junk.annotations.map( ( annotation: IntentionalAny ) => annotation.message ).join( '\n' );

      const errorReport = `Junk found in fluent file:
      
${messages}
${junk.content}
`;

      throw new Error( errorReport );
    } );
  }
}

/**
 * A visitor that uses Fluent AST traversal and collects information about terms, messages, and junk.
 */
export class FluentVisitor extends Visitor {
  public readonly usedTermNames = new Set<string>();
  public readonly usedMessageNames = new Set<string>();
  public readonly usedTerms = new Set<FluentBundlePattern>();
  public readonly foundJunk = new Set<string>();
  public readonly declaredTerms = new Set<string>();

  public override visitTerm( node: IntentionalAny ): void {
    this.declaredTerms.add( node );

    this.genericVisit( node );
  }

  public override visitMessageReference( node: IntentionalAny ): void {
    this.usedMessageNames.add( node.id.name );
    this.genericVisit( node );
  }

  // IntentionalAny because the node type could not be found in Fluent source.
  public override visitTermReference( node: IntentionalAny ): void {

    // Add the term name to the set of used terms
    this.usedTermNames.add( node.id.name );
    this.usedTerms.add( node );

    // Continue traversing the AST
    this.genericVisit( node );
  }

  // Nodes with syntax errors are called "junk" in Fluent and can be visited with this method.
  public override visitJunk( node: IntentionalAny ): void {

    this.foundJunk.add( node );

    this.genericVisit( node );
  }
}

export default FluentLibrary;
export { FluentBundle, FluentResource };
// The pattern type of @fluent/bundle, which the package does not export
export type FluentBundlePattern = string | ComplexPattern;
type ComplexPattern = Array<PatternElement>;
type PatternElement = string | Expression;
type Expression = SelectExpression | VariableReference | TermReference | MessageReference | FunctionReference | Literal;
type SelectExpression = {
  type: 'select';
  selector: Expression;
  variants: Array<Variant>;
  star: number;
};
type VariableReference = {
  type: 'var';
  name: string;
};
type TermReference = {
  type: 'term';
  name: string;
  attr: string | null;
  args: Array<Expression | NamedArgument>;
};
type MessageReference = {
  type: 'mesg';
  name: string;
  attr: string | null;
};
type FunctionReference = {
  type: 'func';
  name: string;
  args: Array<Expression | NamedArgument>;
};
type Variant = {
  key: Literal;
  value: FluentBundlePattern;
};
type NamedArgument = {
  type: 'narg';
  name: string;
  value: Literal;
};
type Literal = StringLiteral | NumberLiteral;
type StringLiteral = {
  type: 'str';
  value: string;
};
type NumberLiteral = {
  type: 'num';
  value: number;
  precision: number;
};
 // Exported as FluentBundlePattern because there is already a Pattern and FluentPattern in SceneryStack
export type { Message };
export { FluentParser };
export { Visitor };
export type { Entry as ASTEntry };
export { SyntaxPattern as FluentSyntaxPattern };
export { Resource as FluentSyntaxResource };