// Copyright 2026, University of Colorado Boulder

/**
 * Walks a Node's subtree and returns a flat, normalized description of every VISUAL LEAF underneath it — the
 * Text, Path and Image nodes that actually put pixels on the screen — expressed in the root Node's own local
 * coordinate frame.
 *
 * THIS IS AN INTROSPECTION API FOR DESIGN AND TESTING TOOLING, in the same family as `Display.getDebugHTML` and
 * `foreignObjectRasterization`. It is NOT part of any rendering path, it is not fast, and NOTHING IN SIM CODE
 * SHOULD IMPORT IT. Tooling loads it on demand with a dynamic `import()` against the chipper dev-server (see
 * `design-lab/spec/visual/run.ts`), so a production build never bundles it. That loader has one obligation:
 * the imports below must resolve to the SAME classes the page under study was built from, or every `instanceof`
 * here answers false — run.ts explains how it arranges that against a bundled sim.
 *
 * DECIMATION IS THE POINT. The result is not a scene-graph dump: nesting is thrown away and only leaves that
 * render something survive. A node is skipped, along with its whole subtree, when it is invisible, fully
 * transparent, or cut away entirely by an ancestor `clipArea`; and a leaf contributes nothing when it renders
 * nothing (an empty Text, a Path with neither fill nor stroke). A leaf shown at less than full opacity, whether its
 * own or inherited from an ancestor, records the opacity it is actually drawn at, so a design's dimmed elements are
 * a recorded fact rather than an invisible one. A dashed stroke records its dash pattern, so a dashed line and a
 * solid one in the same place are different leaves rather than the same one. Paints, fonts and image sources are
 * normalized to comparable values, and bounds are rounded to a tenth of a unit. What comes back is small enough to
 * read, diff and check into a corpus.
 *
 * COORDINATE FRAME. Every `bounds` is in `rootNode`'s LOCAL frame: the walk starts at identity and accumulates
 * each child's `matrix` on the way down, so `rootNode`'s own transform is deliberately not applied. Passing a
 * ScreenView therefore yields numbers directly comparable to its `layoutBounds` constants.
 *
 * WHY A THREADED MATRIX rather than `node.globalBounds`. Scenery permits a DAG, and sims use it for shared icons,
 * so a Node with more than one parent has no single global transform to ask for — `globalBounds` asserts out on
 * exactly those nodes. Accumulating the matrix along the path currently being walked is well defined for every
 * node in a DAG, and lands bounds in the root's frame with no round trip through global coordinates.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import type Bounds2 from '../../../dot/js/Bounds2.js';
import Matrix3 from '../../../dot/js/Matrix3.js';
import type { EllipticalArc } from '../../../kite/js/segments/Segment.js';
import type Shape from '../../../kite/js/Shape.js';
import type IntentionalAny from '../../../phet-core/js/types/IntentionalAny.js';
import Circle from '../nodes/Circle.js';
import Image from '../nodes/Image.js';
import Line from '../nodes/Line.js';
import type Node from '../nodes/Node.js';
import Path from '../nodes/Path.js';
import Rectangle from '../nodes/Rectangle.js';
import RichText from '../nodes/RichText.js';
import Text from '../nodes/Text.js';
import scenery from '../scenery.js';
import Color from './Color.js';
import Font from './Font.js';
import Gradient from './Gradient.js';
import type Paint from './Paint.js';
import Pattern from './Pattern.js';
import type TColor from './TColor.js';
import type TPaint from './TPaint.js';

// The rendered geometry of a Path, as a design would name it. Anything that is not one of the three primitives a
// design actually names is 'other', and is described by its bounds and paints alone.
export type VisualLeafShapeKind = 'rectangle' | 'circle' | 'line' | 'other';

// A normalized paint: a CSS color string for a solid color ('#rrggbb', or 'rgba(r,g,b,a)' when translucent), a
// described record for a gradient or pattern (whose full geometry is not a design fact this records), or null when
// there is no paint at all.
export type VisualLeafPaint = string | {
  type: 'gradient' | 'pattern';
  description: string;
} | null;

// The three font facts a visual design actually specifies, however the node's font happened to be set.
export type VisualLeafFont = {
  size: string;
  weight: string;
  family: string;
};

// A leaf's extent in the root Node's local frame, rounded to a tenth of a unit.
export type VisualLeafBounds = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/**
 * One visual leaf. Keys are emitted in a fixed order (and optional keys are omitted rather than set to undefined)
 * so that `JSON.stringify` of the result is stable and diffable.
 */
export type VisualLeafElement = {

  // Which of the three leaf flavors this is.
  type: 'text' | 'shape' | 'image';

  // Present for 'shape' only.
  kind?: VisualLeafShapeKind;

  // The node's de-mangled class name, and the interesting ancestor class names above it, outermost first.
  constructor: string;
  breadcrumb: string[];

  // Present for 'text' only.
  text?: string;
  font?: VisualLeafFont | null;

  // Present for 'text' (fill only) and 'shape'.
  fill?: VisualLeafPaint;
  stroke?: VisualLeafPaint;
  lineWidth?: number | null;

  // Present for a 'shape' whose stroke is dashed: the dash pattern in the node's own units, as the line width is,
  // rounded to a tenth. Omitted for a solid stroke, so a solid leaf's record is unchanged by this key existing.
  lineDash?: number[];
  cornerRadius?: number;

  // Present for 'image' only.
  naturalWidth?: number;
  naturalHeight?: number;
  src?: string;

  // Present when the leaf is drawn at less than full opacity: the product of the effective opacity of every node
  // from the root down to this one (a disabled node's dimming included), rounded to a thousandth. Omitted at full
  // opacity, so an opaque leaf's record is unchanged by this key existing.
  opacity?: number;

  // null when the node's painted bounds are not finite.
  bounds: VisualLeafBounds | null;

  // Present, and always true, when some ancestor clipArea cuts these bounds. Exact clip geometry is not attempted.
  clipped?: boolean;
};

export type ExtractVisualLeavesOptions = {

  // Bounds differences smaller than this are treated as float noise from bounds computation rather than as real
  // clipping, both when deciding that a branch has been clipped away entirely and when flagging a leaf as clipped.
  geometryEpsilon: number;
};

// The fields one leaf contributes; everything else on the element (constructor, breadcrumb, bounds, clipped) is
// the same for every leaf emitted at a given node and is supplied by the walk.
type EmittedFields = {
  type: 'text' | 'shape' | 'image';
  kind?: VisualLeafShapeKind;
  text?: string;
  font?: VisualLeafFont | null;
  fill?: VisualLeafPaint;
  stroke?: VisualLeafPaint;
  lineWidth?: number | null;
  lineDash?: number[];
  cornerRadius?: number;
  naturalWidth?: number;
  naturalHeight?: number;
  src?: string;
};

// The class names that are PURE LAYOUT: they position their children and render nothing, so naming one in a
// breadcrumb says nothing about what a reader would see. Everything else is kept.
const LAYOUT_CONSTRUCTOR_NAMES = [ 'Node', 'VBox', 'HBox', 'FlowBox', 'GridBox', 'AlignBox', 'ScrollingFlowBox' ];

// The Unicode directional-formatting marks PhET wraps localized strings in: LRM/RLM, the LRE…RLO embedding and
// override set, and the LRI…PDI isolate set. They are invisible, so they are not part of the string a design
// specifies.
const DIRECTIONAL_MARKS = /[‎‏‪-‮⁦-⁩]/g;

// How many nested Property layers a paint is unwrapped through before giving up. Paints are at most a Property of
// a Property in practice; the ceiling only exists so a pathological cycle cannot hang the walk.
const MAX_PAINT_UNWRAP_DEPTH = 5;

// Source strings longer than this are truncated and fingerprinted rather than recorded whole, which is what keeps
// modulify's inlined data URLs from dominating an artifact.
const MAX_SOURCE_LENGTH = 32;

/**
 * Rounds a layout measurement to a tenth of a unit.
 *
 * Sub-tenth differences in computed text and shape bounds are float noise from the measurement itself, not design
 * facts, and leaving them in would make two artifacts of the same screen differ for no reason a reader could see.
 *
 * DELIBERATELY `Math.round` rather than dot's `roundSymmetric`. The two disagree on exact negative halves, which a
 * layout reaches routinely (a stroked edge at x = -1.25 rounds to -12.5 tenths exactly), and this number goes
 * into artifacts that are checked in and diffed. Rounding an artifact corpus differently than the corpus was
 * written would show up as a screenful of one-tenth changes on unrelated commits. Nothing here feeds sim math, so
 * the asymmetry the rule guards against has nothing to bias.
 */
// eslint-disable-next-line phet/bad-sim-text
const round = ( value: number ): number => Math.round( value * 10 ) / 10;

/**
 * Rounds a composite opacity to a thousandth.
 *
 * A product of a few ancestor opacities carries float noise in its last digits (0.3 × 0.1 is not exactly 0.03), and
 * three places is finer than any opacity a design specifies. `Math.round` for the same reason as above.
 */
// eslint-disable-next-line phet/bad-sim-text
const roundOpacity = ( value: number ): number => Math.round( value * 1000 ) / 1000;

/**
 * A short stable fingerprint of a long string (djb2), so that data-URL images stay matchable while staying small.
 *
 * This is a content fingerprint for diffing, NOT a cryptographic hash: collisions are possible in principle and
 * would only ever cause two different images to look alike in a comparison report.
 */
const hash = ( text: string ): string => {
  let value = 5381;
  for ( let i = 0; i < text.length; i++ ) {
    value = ( value * 33 + text.charCodeAt( i ) ) % 4294967296;
  }
  return value.toString( 16 ).padStart( 8, '0' );
};

/**
 * The class name of a node, with the dev-server's transpilation renames undone.
 *
 * Unbuilt TypeScript is transpiled per module, and a class whose name collides with another binding in its module
 * comes out as `_Node` or `Image2`. Those are compiler bookkeeping, not design facts, and leaving them in would
 * both clutter breadcrumbs and stop the layout denylist from recognizing a plain `Node`. This module being typed
 * does not make the problem go away: it is OTHER modules' classes whose names are being read here.
 *
 * NOTE: the de-mangling is heuristic. A class genuinely named with a trailing digit is renamed too.
 *
 * @param node - any node; its own class name is read, so subclasses report their own name
 * @returns the de-mangled class name, or '(anonymous)' when the class has no name at all
 */
export const constructorNameOf = ( node: Node ): string => {
  const raw = ( node.constructor && node.constructor.name ) || '(anonymous)';
  return raw.replace( /^_+/, '' ).replace( /\d+$/, '' ) || raw;
};

/**
 * Unwraps a Property-valued paint down to the paint it currently holds.
 *
 * PhET paints are frequently `ProfileColorProperty`s or `DerivedProperty`s, and occasionally a Property of a
 * Property, so a fixed number of unwrapping steps is taken rather than one.
 *
 * @returns the innermost non-Property value: a Paint, a Color, a CSS string, or null/undefined
 */
// A color-valued paint can only ever unwrap to a color, which spares gradient stops a Paint case they cannot hit.
function unwrapPaint( paint: TColor | undefined ): Color | string | null | undefined;
function unwrapPaint( paint: TPaint | null | undefined ): Paint | Color | string | null | undefined;
function unwrapPaint( paint: TPaint | null | undefined ): Paint | Color | string | null | undefined {

  // Deliberately untyped: the whole point is to walk through however many Property layers are actually present,
  // and TColor's union of Property types cannot express "and then keep going".
  let current: IntentionalAny = paint;
  for ( let i = 0; i < MAX_PAINT_UNWRAP_DEPTH && current && typeof current === 'object' && typeof current.link === 'function'; i++ ) {
    current = current.value;
  }
  return current;
}

/**
 * A gradient or pattern described by its stops or its image, rather than by an opaque `[object Object]`.
 *
 * The class name is taken raw (NOT de-mangled), because gradient classes live in scenery and are not renamed, and
 * because two descriptions only compare usefully when they are produced the same way.
 *
 * @param paint - a Paint that is not a solid color
 * @returns e.g. `LinearGradient[0:rgb(254,246,180), 1:rgb(254,225,5)]` or `Pattern[bucket.png]`
 */
const describeNonColorPaint = ( paint: Paint ): string => {
  if ( paint instanceof Gradient ) {
    const stops = paint.stops.map( stop => {
      const color = stop.color ? unwrapPaint( stop.color ) : null;
      const css = color ? Color.toColor( color ).toCSS() : 'null';
      return `${stop.ratio}:${css}`;
    } );
    return `${paint.constructor.name}[${stops.join( ', ' )}]`;
  }
  if ( paint instanceof Pattern && paint.image ) {
    const source = String( paint.image.src || '' );
    return `${paint.constructor.name}[${source.length > MAX_SOURCE_LENGTH ? `${source.slice( 0, MAX_SOURCE_LENGTH )}#${hash( source )}` : source}]`;
  }
  return String( paint );
};

/**
 * Normalizes a Scenery paint to a comparable value.
 *
 * A solid color becomes a CSS string so that the many ways of spelling one color (a Color, a hex string, a
 * ProfileColorProperty holding either) all normalize to the same text. A gradient or pattern becomes a
 * `{ type, description }` record instead, because its full geometry is not among the design facts recorded here.
 *
 * @returns null when there is no paint — which is itself a design fact, and is how an unfilled Path is recognized
 */
const paintSnapshot = ( paint: TPaint | null | undefined ): VisualLeafPaint => {
  const resolved = unwrapPaint( paint );
  if ( resolved === null || resolved === undefined ) {
    return null;
  }
  if ( typeof resolved === 'string' || resolved instanceof Color ) {
    const color = Color.toColor( resolved );
    return color.alpha === 1 ? color.toHexString() : color.toCSS();
  }
  return {
    type: resolved instanceof Gradient ? 'gradient' : 'pattern',
    description: describeNonColorPaint( resolved )
  };
};

/**
 * Classifies a Path's rendered geometry.
 *
 * The constructor answers it outright for the three primitives designs actually name, including subclasses such as
 * scenery-phet's `HSeparator`, which is a `Line`. A hand-built Shape is inspected instead: one closed
 * full-perimeter elliptical arc with equal extents is a circle, four axis-aligned lines are a rectangle, and one
 * open line segment is a line. Anything else is 'other'.
 *
 * @param node - the Path being classified
 * @returns the shape kind; never throws, since a Path whose shape cannot be realized is simply 'other'
 */
const shapeKind = ( node: Path ): VisualLeafShapeKind => {
  if ( node instanceof Rectangle ) { return 'rectangle'; }
  if ( node instanceof Circle ) { return 'circle'; }
  if ( node instanceof Line ) { return 'line'; }

  let shape: Shape | null = null;
  try {
    shape = node.shape;
  }
  catch( e ) { /* a Path whose shape cannot be realized contributes no classification */ }
  if ( !shape || !shape.subpaths ) {
    return 'other';
  }
  const subpaths = shape.subpaths.filter( subpath => subpath.segments.length > 0 );
  if ( subpaths.length !== 1 ) {
    return 'other';
  }
  const subpath = subpaths[ 0 ];
  const segmentType = ( index: number ) => subpath.segments[ index ].serialize().type;
  const firstSegment = subpath.segments[ 0 ];

  // The serialized type has already established what this segment is; `isFullPerimeter` is declared on the arc
  // segments rather than on the Segment base class, so the cast is what says so to the compiler.
  if ( subpath.closed && subpath.segments.length === 1 && segmentType( 0 ) === 'EllipticalArc' &&
       ( firstSegment as EllipticalArc ).isFullPerimeter ) {
    return Math.abs( shape.bounds.width - shape.bounds.height ) < 0.5 ? 'circle' : 'other';
  }
  if ( subpath.closed && subpath.segments.length === 4 &&
       subpath.segments.every( segment => segment.serialize().type === 'Line' &&
                                          ( segment.start.x === segment.end.x || segment.start.y === segment.end.y ) ) ) {
    return 'rectangle';
  }
  if ( !subpath.closed && subpath.segments.length === 1 && segmentType( 0 ) === 'Line' ) {
    return 'line';
  }
  return 'other';
};

/**
 * Strips the Unicode directional-formatting marks PhET wraps localized strings in, and trims the result.
 *
 * Those marks are invisible, so leaving them in would make a string that reads identically compare as different.
 */
const stripDirectionalMarks = ( text: string ): string => String( text ).replace( DIRECTIONAL_MARKS, '' ).trim();

/**
 * The three font facts a visual design actually specifies, however the node's font was set.
 *
 * Text exposes them directly, but RichText holds an unparsed `Font | string`, so a CSS shorthand
 * ('bold 14px sans-serif') is parsed into the same shape rather than reported as one opaque blob that could never
 * be compared against a Text's.
 *
 * @returns null only when a RichText's font is somehow absent
 */
const fontSnapshot = ( node: Text | RichText ): VisualLeafFont | null => {
  if ( node instanceof Text ) {
    return { size: String( node.fontSize ), weight: String( node.fontWeight ), family: String( node.fontFamily ) };
  }
  const font = typeof node.font === 'string' ? Font.fromCSS( node.font ) : node.font;
  return font ? { size: String( font.size ), weight: String( font.weight ), family: String( font.family ) } : null;
};

/**
 * The identifying suffix of an image source: a filename, or a truncated data URL plus a hash of the whole.
 *
 * @returns undefined for an empty source, which is how the `src` key is omitted entirely for a canvas-backed Image
 */
const shortenSource = ( source: string ): string | undefined => {
  if ( !source ) {
    return undefined;
  }
  if ( source.startsWith( 'data:' ) ) {
    return `${source.slice( 0, MAX_SOURCE_LENGTH )}…#${hash( source )}`;
  }
  return source.split( '/' ).pop();
};

/**
 * Walks `rootNode`'s subtree and returns every visual leaf under it, in depth-first traversal order.
 *
 * Ordering is the traversal order and nothing else — callers that want a stable, content-addressed order are
 * expected to sort the result themselves, because the useful sort depends on what the caller is comparing.
 *
 * SIDE EFFECTS: none on the scene graph. Bounds are read, which can validate lazily-computed bounds, but nothing
 * is mutated. The caller is responsible for having the scene in the state it wants described — laid out, stepped
 * and painted — before calling.
 *
 * @param rootNode - the subtree root; its own transform is NOT applied, so bounds come back in its local frame
 * @param options - see ExtractVisualLeavesOptions
 * @returns a flat array of leaves, in traversal order
 */
const extractVisualLeaves = ( rootNode: Node, options: ExtractVisualLeavesOptions ): VisualLeafElement[] => {

  const elements: VisualLeafElement[] = [];

  /**
   * Visits one node, emitting an element for it if it is a visual leaf, and recursing into its children.
   *
   * @param node - the node to visit
   * @param breadcrumb - the interesting ancestor constructor names above it, outermost first
   * @param clipBoundsList - every ancestor clipArea, already in the root Node's local frame
   * @param matrix - transform from this node's local frame to the root Node's local frame
   * @param inheritedOpacity - the product of every ancestor's effective opacity, from the root down to this node's parent
   */
  const visit = ( node: Node, breadcrumb: string[], clipBoundsList: Bounds2[], matrix: Matrix3, inheritedOpacity: number ): void => {
    if ( !node.visible || node.effectiveOpacity === 0 ) {
      return;
    }

    // What this node's pixels are actually shown at: its own effective opacity, which already folds in the dimming
    // of a disabled node, under every ancestor's. Kept unrounded here so that the rounding never compounds down
    // the tree; it is rounded once, when a leaf records it.
    const opacity = inheritedOpacity * node.effectiveOpacity;

    let clips = clipBoundsList;
    if ( node.clipArea ) {
      clips = clipBoundsList.concat( [ node.clipArea.bounds.transformed( matrix ) ] );
    }

    // The whole subtree's extent, used only to decide whether an ancestor clip has cut the branch away entirely.
    const branchBounds = node.localBounds;
    if ( branchBounds.isFinite() ) {
      const branchInRootFrame = branchBounds.transformed( matrix );
      for ( const clipBounds of clips ) {
        const intersection = branchInRootFrame.intersection( clipBounds );

        // Nothing in this branch renders a pixel, so the branch is dropped rather than recorded as clipped.
        if ( intersection.isEmpty() || intersection.width < options.geometryEpsilon || intersection.height < options.geometryEpsilon ) {
          return;
        }
      }
    }

    const constructor = constructorNameOf( node );
    const isRichText = node instanceof RichText;

    // What this node itself paints, excluding its children — a Rectangle used as a container contributes its own
    // rectangle and nothing more. RichText is the exception: it paints through child glyph nodes.
    const paintedBounds = isRichText ? node.localBounds : node.selfBounds;
    const inRootFrame = paintedBounds.isFinite() ? paintedBounds.transformed( matrix ) : null;

    let clipped = false;
    if ( inRootFrame ) {
      for ( const clipBounds of clips ) {
        const intersection = inRootFrame.intersection( clipBounds );
        if ( intersection.width < inRootFrame.width - options.geometryEpsilon ||
             intersection.height < inRootFrame.height - options.geometryEpsilon ) {
          clipped = true;
        }
      }
    }

    const bounds: VisualLeafBounds | null = inRootFrame ? {
      left: round( inRootFrame.minX ),
      top: round( inRootFrame.minY ),
      width: round( inRootFrame.width ),
      height: round( inRootFrame.height )
    } : null;

    /**
     * Emits one element, in the artifact's canonical key order.
     *
     * The keys are assigned one at a time, in order, rather than written as one object literal, because a JSON
     * artifact's key order IS its diffability — and because an absent optional key must be absent rather than
     * present-and-undefined.
     */
    const emit = ( fields: EmittedFields ): void => {
      const element = { type: fields.type } as VisualLeafElement;
      if ( fields.kind !== undefined ) { element.kind = fields.kind; }
      element.constructor = constructor;
      element.breadcrumb = breadcrumb;
      if ( fields.text !== undefined ) { element.text = fields.text; }
      if ( fields.font !== undefined ) { element.font = fields.font; }
      if ( fields.fill !== undefined ) { element.fill = fields.fill; }
      if ( fields.stroke !== undefined ) { element.stroke = fields.stroke; }
      if ( fields.lineWidth !== undefined ) { element.lineWidth = fields.lineWidth; }
      if ( fields.lineDash !== undefined ) { element.lineDash = fields.lineDash; }
      if ( fields.cornerRadius !== undefined ) { element.cornerRadius = fields.cornerRadius; }
      if ( fields.naturalWidth !== undefined ) { element.naturalWidth = fields.naturalWidth; }
      if ( fields.naturalHeight !== undefined ) { element.naturalHeight = fields.naturalHeight; }
      if ( fields.src !== undefined ) { element.src = fields.src; }
      if ( roundOpacity( opacity ) < 1 ) { element.opacity = roundOpacity( opacity ); }
      element.bounds = bounds;
      if ( clipped ) { element.clipped = true; }
      elements.push( element );
    };

    // RichText is a leaf here even though it is a Node with children: its children ARE its glyphs, and recursing
    // would replace one readable string with a pile of per-run fragments.
    if ( isRichText || node instanceof Text ) {
      const text = stripDirectionalMarks( node.string );
      if ( text.length > 0 && bounds ) {
        emit( {
          type: 'text',
          text: text,
          font: fontSnapshot( node ),
          fill: paintSnapshot( node.fill )
        } );
      }
      return;
    }

    if ( node instanceof Image ) {
      let image: HTMLImageElement | null = null;
      try {

        // Only an HTMLImageElement carries a natural size and a src; a canvas-backed Image falls back below.
        const parsedImage = node.image;
        image = parsedImage instanceof HTMLImageElement ? parsedImage : null;
      }
      catch( e ) { /* an Image whose source has not resolved reports no natural size */ }
      if ( bounds ) {
        emit( {
          type: 'image',
          naturalWidth: image && image.naturalWidth ? image.naturalWidth : node.imageWidth,
          naturalHeight: image && image.naturalHeight ? image.naturalHeight : node.imageHeight,
          src: shortenSource( image && image.src ? String( image.src ) : '' )
        } );
      }
    }
    else if ( node instanceof Path ) {
      const fill = paintSnapshot( node.fill );
      const stroke = paintSnapshot( node.stroke );

      // A Path with neither fill nor stroke is a spacer or a container in Path's clothing: it renders nothing.
      if ( bounds && ( fill !== null || stroke !== null ) ) {
        const cornerRadius = node instanceof Rectangle && node.cornerXRadius > 0 ? round( node.cornerXRadius ) : undefined;

        // A dash pattern is only drawn on a stroke, so a fill-only Path that happens to carry one is solid.
        const lineDash = stroke !== null && node.lineDash.length > 0 ? node.lineDash.map( round ) : undefined;
        emit( {
          type: 'shape',
          kind: shapeKind( node ),
          fill: fill,
          stroke: stroke,
          lineWidth: node.lineWidth,
          lineDash: lineDash,
          cornerRadius: cornerRadius
        } );
      }
    }

    const childBreadcrumb = LAYOUT_CONSTRUCTOR_NAMES.includes( constructor ) ||
                            breadcrumb[ breadcrumb.length - 1 ] === constructor ?
                            breadcrumb : breadcrumb.concat( [ constructor ] );
    node.children.forEach( child => visit( child, childBreadcrumb, clips, matrix.timesMatrix( child.matrix ), opacity ) );
  };

  visit( rootNode, [], [], Matrix3.IDENTITY, 1 );

  return elements;
};

scenery.register( 'extractVisualLeaves', extractVisualLeaves );

export default extractVisualLeaves;
