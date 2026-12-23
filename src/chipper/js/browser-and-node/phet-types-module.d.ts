// Copyright 2025-2026, University of Colorado Boulder

/**
 * Ambient type declarations for PhET code that requires import statements. Please note this type declaration file is in
 * module model, unlike phet-types.d.ts which is in globals mode.  We cannot use globals mode here because we must import
 * lodash.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import * as lodash from 'lodash';
import { QueryStringMachine as QueryStringMachineModule } from '../../../query-string-machine/js/QueryStringMachineModule.js';

declare global {

  // Only some PhET-iO wrapper pages and test pages load lodash as a global. Other source imports from lodash-es, which
  // no-lodash-global.eslint.config.mjs enforces. Specify the correct type to work around the TS2686 warning in WebStorm/IntelliJ
  // See https://github.com/phetsims/chipper/issues/1402
  const _: typeof lodash;

  const QueryStringMachine: typeof QueryStringMachineModule;

  interface Window { // eslint-disable-line @typescript-eslint/consistent-type-definitions
    _: typeof lodash;
    QueryStringMachine: typeof QueryStringMachineModule;
  }
}