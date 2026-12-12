// Copyright 2021-2026, University of Colorado Boulder

/**
 * ManualConstraint exists for cases where imperative-based positioning code (e.g. `node.left = otherNode.right + 5`)
 * is best for a case, and should be rerun whenever one of the nodes changes bounds.
 *
 * ManualConstraint also can handle cases where the nodes do not live in the same coordinate frame (but instead with
 * some common ancestor).
 *
 * For example:
 *
 * new ManualConstraint( ancestorNode, [ firstNode, secondNode ], ( firstProxy, secondProxy ) => {
 *   firstProxy.left = secondProxy.right + 5;
 *   secondProxy.centerY = firstProxy.centerY;
 * } );
 *
 * Notably in the callback, it uses LayoutProxy (which has the positional getters/setters of an object, and handles
 * coordinate transforms).
 *
 * The list may also include axon Properties that are not tied to a Node. The layout is rerun when one changes, and the
 * callback receives its current value in the matching position. For example:
 *
 * new ManualConstraint( screenView, [ panel, screenView.visibleBoundsProperty ], ( panelProxy, visibleBounds ) => {
 *   panelProxy.right = visibleBounds.right - 10;
 * } );
 *
 * See https://scenerystack.org/learn/scenery-layout/#ManualConstraint for details
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import { isTReadOnlyProperty, type TReadOnlyProperty } from '../../../../axon/js/TReadOnlyProperty.js';
import type IntentionalAny from '../../../../phet-core/js/types/IntentionalAny.js';
import LayoutCell from '../../layout/constraints/LayoutCell.js';
import LayoutConstraint from '../../layout/constraints/LayoutConstraint.js';
import LayoutProxy from '../../layout/LayoutProxy.js';
import Node from '../../nodes/Node.js';
import scenery from '../../scenery.js';
import { every, some, uniq } from 'lodash-es';

// Something the layout depends on: a Node (seen as a LayoutProxy in the callback), or a Property (seen as its value)
export type ManualConstraintDependency = Node | TReadOnlyProperty<unknown>;

// Turns a tuple of dependencies into the tuple of callback arguments: a LayoutProxy for each Node, and the value for
// each Property.
type LayoutCallbackArguments<T> = {
  [K in keyof T]: T[K] extends Node ? LayoutProxy : T[K] extends TReadOnlyProperty<infer Value> ? Value : never
};
type LayoutCallback<T extends ManualConstraintDependency[]> = ( ...args: LayoutCallbackArguments<T> ) => void;

// When every dependency is a Node, every callback argument is a LayoutProxy. This has no conditional type, so it also
// works when a dependency has a type that TypeScript cannot resolve yet, like the polymorphic `this` of a Node subtype.
type NodeLayoutCallback<T extends unknown[]> = ( ...args: { [K in keyof T]: LayoutProxy } ) => void;

export default class ManualConstraint<T extends ManualConstraintDependency[]> extends LayoutConstraint {

  // The dependencies that are Nodes, and the distinct dependencies that are Properties
  private readonly nodes: Node[];
  private readonly properties: TReadOnlyProperty<unknown>[];

  // Cells provide us LayoutProxy and connection tracking. One for each Node.
  private readonly cells: LayoutCell[];

  // For each dependency, the function that gives its callback argument
  private readonly argumentGetters: ( () => unknown )[];

  // The user-supplied callback that should be called to do layout
  private readonly layoutCallback: LayoutCallback<T>;

  // Listens to the Properties. It is separate from _updateLayoutListener, which LayoutConstraint adds to each Node's
  // own Properties (bounds, visibility, etc.), so that a Node and one of those Properties can both be listed.
  private readonly propertyListener = () => this.updateLayoutAutomatically();

  // Nodes only. The callback is not checked against the number of Nodes, so prefer ManualConstraint.create, which is.
  // The constructor cannot do the same: it has no type parameter of its own, and a parameter type that both infers a
  // tuple and admits only Nodes stops TypeScript from inferring the tuple.
  public constructor( ancestorNode: Node, nodes: Node[], layoutCallback: ( ...args: LayoutProxy[] ) => void );

  // Nodes and Properties. The [ ...T ] makes TypeScript infer a tuple, so that each callback argument gets the type for
  // its position.
  public constructor( ancestorNode: Node, dependencies: [ ...T ], layoutCallback: LayoutCallback<T> );
  public constructor( ancestorNode: Node, dependencies: T, layoutCallback: LayoutCallback<T> | ( ( ...args: LayoutProxy[] ) => void ) ) {

    assert && assert( Array.isArray( dependencies ) && every( dependencies,
      dependency => dependency instanceof Node || isTReadOnlyProperty( dependency ) ) );

    super( ancestorNode );

    // Don't churn updates during construction
    this.lock();

    this.nodes = dependencies.filter( dependency => dependency instanceof Node );

    // A Property listed twice is listened to once
    this.properties = uniq( dependencies.filter( ( dependency ): dependency is TReadOnlyProperty<unknown> => !( dependency instanceof Node ) ) );

    this.cells = [];

    // One getter for each dependency, in the order of the callback arguments
    this.argumentGetters = dependencies.map( dependency => {
      if ( dependency instanceof Node ) {

        // Having cells will give us proxy Properties and listening for when it's added for free
        const cell = new LayoutCell( this, dependency, null );
        this.cells.push( cell );
        return () => cell.proxy;
      }
      else {
        return () => dependency.value;
      }
    } );

    this.layoutCallback = layoutCallback as LayoutCallback<T>;

    // Hook up to listen to these nodes (will be handled by LayoutConstraint disposal)
    this.nodes.forEach( node => this.addNode( node, false ) );

    // Rerun the layout when a Property changes (unlinked in dispose)
    this.properties.forEach( property => property.lazyLink( this.propertyListener ) );

    // Run the layout manually at the start
    this.unlock();
    this.updateLayout();
  }

  /**
   * (scenery-internal)
   */
  public override layout(): void {
    super.layout();

    assert && assert( every( this.nodes, node => !node.isDisposed ) );

    // Don't do layout if something is missing
    const isMissingProxy = some( this.cells, cell => !cell.isConnected() );
    if ( !isMissingProxy ) {
      const callbackArguments = this.argumentGetters.map( getArgument => getArgument() );

      this.layoutCallback.apply( null, callbackArguments as LayoutCallbackArguments<T> );

      this.finishedLayoutEmitter.emit();
    }
  }

  /**
   * Releases references
   */
  public override dispose(): void {
    this.cells.forEach( cell => cell.dispose() );
    this.properties.forEach( property => property.unlink( this.propertyListener ) );

    super.dispose();
  }

  public static create<T extends Node[]>( ancestorNode: Node, nodes: [ ...T ], layoutCallback: NodeLayoutCallback<T> ): ManualConstraint<T>;
  public static create<T extends ManualConstraintDependency[]>( ancestorNode: Node, dependencies: [ ...T ], layoutCallback: LayoutCallback<T> ): ManualConstraint<T>;
  public static create( ancestorNode: Node, dependencies: ManualConstraintDependency[], layoutCallback: ( ...args: IntentionalAny[] ) => void ): ManualConstraint<ManualConstraintDependency[]> {
    return new ManualConstraint( ancestorNode, dependencies, layoutCallback );
  }
}

scenery.register( 'ManualConstraint', ManualConstraint );