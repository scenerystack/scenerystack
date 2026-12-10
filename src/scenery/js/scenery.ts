// Copyright 2013-2026, University of Colorado Boulder

/**
 * The main 'scenery' namespace object for the exported (built) API. Used internally in some places where there are
 * potential circular dependencies.
 *
 * The returned scenery object namespace may be incomplete if not all modules are listed as
 * dependencies. Please use the 'main' module for that purpose if all of Scenery is desired.
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import Namespace from '../../phet-core/js/Namespace.js';
import IntentionalAny from '../../phet-core/js/types/IntentionalAny.js';

// The global logger while logging is enabled. Written out rather than taken from the global's type, because the
// SceneryStack build turns the global into a module variable of this type.
type SceneryLog = Record<string, ( ob: IntentionalAny, style?: string ) => void> & {
  push(): void;
  pop(): void;
  getDepth(): number;
};

type LogFunction = ( ...args: IntentionalAny[] ) => void;

// scenery-internal
window.sceneryLog = null;

let logPadding = '';

/*---------------------------------------------------------------------------*
 * Logging
 * TODO: Move this out of scenery.ts if possible https://github.com/phetsims/scenery/issues/1581
 *---------------------------------------------------------------------------*/

// Scenery internal log function to be used to log to scenery.logString (does not include color/css)
const stringLogFunction = ( message: string ): void => {
  scenery.logString += `${message.replace( /%c/g, '' )}\n`;
};

// Scenery internal log function to be used to log to the console.
const consoleLogFunction: LogFunction = ( ...args ) => {

  // allow for the console to not exist
  window.console && window.console.log && window.console.log( ...args );
};

// List of Scenery's loggers, with their display name and (if using console) the display style.
const logProperties: Record<string, { name: string; style: string }> = {
  dirty: { name: 'dirty', style: 'color: #888;' },
  bounds: { name: 'bounds', style: 'color: #888;' },
  hitTest: { name: 'hitTest', style: 'color: #888;' },
  hitTestInternal: { name: 'hitTestInternal', style: 'color: #888;' },
  PerfCritical: { name: 'Perf', style: 'color: #f00;' },
  PerfMajor: { name: 'Perf', style: 'color: #aa0;' },
  PerfMinor: { name: 'Perf', style: 'color: #088;' },
  PerfVerbose: { name: 'Perf', style: 'color: #888;' },
  Cursor: { name: 'Cursor', style: '' },
  Stitch: { name: 'Stitch', style: '' },
  StitchDrawables: { name: 'Stitch', style: '' },
  GreedyStitcher: { name: 'Greedy', style: 'color: #088;' },
  GreedyVerbose: { name: 'Greedy', style: 'color: #888;' },
  RelativeTransform: { name: 'RelativeTransform', style: 'color: #606;' },
  BackboneDrawable: { name: 'Backbone', style: 'color: #a00;' },
  CanvasBlock: { name: 'Canvas', style: '' },
  WebGLBlock: { name: 'WebGL', style: '' },
  Display: { name: 'Display', style: '' },
  DOMBlock: { name: 'DOM', style: '' },
  Drawable: { name: '', style: '' },
  FittedBlock: { name: 'FittedBlock', style: '' },
  Instance: { name: 'Instance', style: '' },
  InstanceTree: { name: 'InstanceTree', style: '' },
  ChangeInterval: { name: 'ChangeInterval', style: 'color: #0a0;' },
  SVGBlock: { name: 'SVG', style: '' },
  SVGGroup: { name: 'SVGGroup', style: '' },
  ImageSVGDrawable: { name: 'ImageSVGDrawable', style: '' },
  Paints: { name: 'Paints', style: '' },
  Filters: { name: 'Filters', style: '' },
  AlignBox: { name: 'AlignBox', style: '' },
  AlignGroup: { name: 'AlignGroup', style: '' },
  RichText: { name: 'RichText', style: '' },

  Sim: { name: 'Sim', style: '' },

  // Accessibility-related
  ParallelDOM: { name: 'ParallelDOM', style: '' },
  PDOMInstance: { name: 'PDOMInstance', style: '' },
  PDOMTree: { name: 'PDOMTree', style: '' },
  PDOMDisplaysInfo: { name: 'PDOMDisplaysInfo', style: '' },
  KeyboardFuzzer: { name: 'KeyboardFuzzer', style: '' },

  // Input-related
  InputListener: { name: 'InputListener', style: '' },
  InputEvent: { name: 'InputEvent', style: '' },
  OnInput: { name: 'OnInput', style: '' },
  Pointer: { name: 'Pointer', style: '' },
  Input: { name: 'Input', style: '' }, // When "logical" input functions are called, and related tasks
  EventDispatch: { name: 'EventDispatch', style: '' }, // When an event is dispatched, and when listeners are triggered
  EventPath: { name: 'EventPath', style: '' } // User-readable form for whenever an event is dispatched
};

/**
 * The scenery namespace, with Scenery's logging controls. Other modules register themselves on it.
 */
class SceneryNamespace extends Namespace {

  // Scenery log string (accumulated if switchLogToString() is used).
  public logString = '';

  // scenery-internal - The log function in use, switched between the console and the log string
  public logFunction: LogFunction = consoleLogFunction;

  public constructor() {
    super( 'scenery' );
  }

  /**
   * Switches Scenery's logging to print to the developer console.
   */
  public switchLogToConsole(): void {
    this.logFunction = consoleLogFunction;
  }

  /**
   * Switches Scenery's logging to append to the log string.
   */
  public switchLogToString(): void {
    window.console && window.console.log( 'switching to string log' );
    this.logFunction = stringLogFunction;
  }

  /**
   * Enables a specific single logger, OR a composite logger ('stitch', 'perf', 'input', 'a11y' or 'pdom'). Logging
   * must already be enabled.
   *
   * @param name - a key of logProperties, or a composite logger name
   */
  public enableIndividualLog( name: string ): void {
    if ( name === 'stitch' ) {
      this.enableIndividualLog( 'Stitch' );
      this.enableIndividualLog( 'StitchDrawables' );
      this.enableIndividualLog( 'GreedyStitcher' );
      this.enableIndividualLog( 'GreedyVerbose' );
      return;
    }

    if ( name === 'perf' ) {
      this.enableIndividualLog( 'PerfCritical' );
      this.enableIndividualLog( 'PerfMajor' );
      this.enableIndividualLog( 'PerfMinor' );
      this.enableIndividualLog( 'PerfVerbose' );
      return;
    }

    if ( name === 'input' ) {
      this.enableIndividualLog( 'InputListener' );
      this.enableIndividualLog( 'InputEvent' );
      this.enableIndividualLog( 'OnInput' );
      this.enableIndividualLog( 'Pointer' );
      this.enableIndividualLog( 'Input' );
      this.enableIndividualLog( 'EventDispatch' );
      this.enableIndividualLog( 'EventPath' );
      return;
    }
    if ( name === 'a11y' || name === 'pdom' ) {
      this.enableIndividualLog( 'ParallelDOM' );
      this.enableIndividualLog( 'PDOMInstance' );
      this.enableIndividualLog( 'PDOMTree' );
      this.enableIndividualLog( 'PDOMDisplaysInfo' );
      return;
    }

    if ( name ) {
      assert && assert( logProperties[ name ],
        `Unknown logger: ${name}, please use periods (.) to separate different log names` );

      const log = window.sceneryLog as SceneryLog;
      log[ name ] = log[ name ] || ( ( ob: IntentionalAny, styleOverride?: string ) => {
        const data = logProperties[ name ];

        const prefix = data.name ? `[${data.name}] ` : '';
        const padStyle = 'color: #ddd;';
        this.logFunction( `%c${logPadding}%c${prefix}${ob}`, padStyle, styleOverride ? styleOverride : data.style );
      } );
    }
  }

  /**
   * Disables a specific log. TODO: handle stitch and perf composite loggers https://github.com/phetsims/scenery/issues/1581
   */
  public disableIndividualLog( name: string ): void {
    if ( name ) {
      delete ( window.sceneryLog as SceneryLog )[ name ];
    }
  }

  /**
   * Enables multiple loggers.
   *
   * @param logNames - keys from logProperties, or composite logger names
   */
  public enableLogging( logNames: string[] ): void {
    const log = ( ob: IntentionalAny ) => { this.logFunction( ob ); };

    window.sceneryLog = Object.assign( log, {
      push: () => {
        logPadding += '| ';
      },
      pop: () => {
        logPadding = logPadding.slice( 0, -2 );
      },
      getDepth: () => logPadding.length / 2
    } ) as unknown as SceneryLog;

    logNames.forEach( logName => this.enableIndividualLog( logName ) );
  }

  /**
   * Disables Scenery logging.
   */
  public disableLogging(): void {
    window.sceneryLog = null;
  }

  /**
   * scenery-internal - Whether performance logging is active (may actually reduce performance). Logging must already
   * be enabled.
   */
  public isLoggingPerformance(): boolean {
    const log = window.sceneryLog as SceneryLog;
    return !!( log.PerfCritical || log.PerfMajor || log.PerfMinor || log.PerfVerbose );
  }
}

const scenery = new SceneryNamespace();

export default scenery;
