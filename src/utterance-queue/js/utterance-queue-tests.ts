// Copyright 2019-2026, University of Colorado Boulder

/**
 * Unit tests for utterance-queue.
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */

import qunitStart from '../../chipper/js/browser/sim-tests/qunitStart.js';
import './ResponsePacketTests.js';
import './UtteranceTests.js';
import './UtteranceQueueTests.js';
import './UtteranceQueueTimingTests.js';

// Since our tests are loaded asynchronously, we must direct QUnit to begin the tests
qunitStart();