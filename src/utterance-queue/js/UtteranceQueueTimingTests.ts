// Copyright 2026, University of Colorado Boulder

/**
 * QUnit tests for when an UtteranceQueue decides an utterance has waited out its delay.
 *
 * The queue accumulates waiting time one frame at a time, so these tests step it by exact frames rather than by wall
 * clock, and use an announcer that records synchronously, so that "spoken on frame N" is a precise claim. Each test
 * body runs to completion without yielding, so no timer callback can add time to the queue while it is under test.
 *
 * @author Andy Sautins (PhET Interactive Simulations)
 */

import Announcer from './Announcer.js';
import type { ResolvedResponse } from './ResponsePacket.js';
import Utterance from './Utterance.js';
import UtteranceQueue from './UtteranceQueue.js';

// One frame of a 60 Hz clock, in seconds, which is what the queue is stepped with.
const FRAME = 1 / 60;

/**
 * An announcer that speaks nothing and completes each announcement on the spot, recording what it was given.
 */
class RecordingAnnouncer extends Announcer {
  public readonly spoken: string[] = [];

  public override announce( announceText: ResolvedResponse, utterance: Utterance ): void {
    this.spoken.push( String( announceText ) );
    this.announcementCompleteEmitter.emit( utterance, announceText );
  }

  public override cancelUtterance( utterance: Utterance ): void {
    // nothing is ever in flight
  }

  public override cancel(): void {
    // nothing is ever in flight
  }
}

/**
 * A fresh queue speaking through a recording announcer.
 *
 * The announcer is marked as having spoken already. Until an announcer has spoken once, the queue speaks each new
 * utterance immediately to satisfy browsers that want the first speech to come from a synchronous user action, and
 * that would bypass the delays these tests are about.
 *
 * @returns the queue and the announcer it speaks through
 */
const createQueue = (): { queue: UtteranceQueue<RecordingAnnouncer>; announcer: RecordingAnnouncer } => {
  const announcer = new RecordingAnnouncer();
  announcer.hasSpoken = true;
  const queue = new UtteranceQueue( announcer );
  return { queue: queue, announcer: announcer };
};

/**
 * Advances the queue by whole frames of the 60 Hz clock.
 *
 * @param queue - the queue to step
 * @param frames - how many frames to advance
 */
const stepFrames = ( queue: UtteranceQueue<RecordingAnnouncer>, frames: number ): void => {
  for ( let i = 0; i < frames; i++ ) {
    queue[ 'stepQueue' ]( FRAME );
  }
};

QUnit.module( 'UtteranceQueue timing' );

QUnit.test( 'a delay that is a whole number of frames is reached on that frame, not one later', assert => {
  const { queue, announcer } = createQueue();

  // 1000 ms is sixty frames. Summing sixty frame times lands a few trillionths of a millisecond short of 1000, which
  // used to hold the utterance back until frame sixty-one.
  const utterance = new Utterance( { alert: 'focus response', alertDelay: 1000 } );
  queue.addToBack( utterance );

  stepFrames( queue, 59 );
  assert.deepEqual( announcer.spoken, [], 'nothing is spoken before the delay has elapsed' );

  stepFrames( queue, 1 );
  assert.deepEqual( announcer.spoken, [ 'focus response' ], 'spoken on exactly the sixtieth frame' );

  queue.dispose();
} );

QUnit.test( 'the default delay is reached on its own frame too', assert => {
  const { queue, announcer } = createQueue();

  // The default stable delay of 200 ms is twelve frames.
  const frames = Utterance.DEFAULT_ALERT_STABLE_DELAY / ( FRAME * 1000 );
  assert.equal( frames, 12, 'the default delay is a whole number of frames, which is the case this guards' );

  const utterance = new Utterance( { alert: 'default delay' } );
  queue.addToBack( utterance );

  stepFrames( queue, frames - 1 );
  assert.deepEqual( announcer.spoken, [], 'nothing is spoken one frame early' );

  stepFrames( queue, 1 );
  assert.deepEqual( announcer.spoken, [ 'default delay' ], 'spoken on exactly the twelfth frame' );

  queue.dispose();
} );

QUnit.test( 'the maximum delay is reached on its own frame while the utterance is still being re-added', assert => {
  const { queue, announcer } = createQueue();

  // Re-adding every frame keeps resetting the stability clock, so only the maximum delay can let this through.
  const utterance = new Utterance( { alert: 'kept fresh', alertDelay: 1000, alertMaximumDelay: 1000 } );
  for ( let frame = 0; frame < 60; frame++ ) {
    queue.addToBack( utterance );
    stepFrames( queue, 1 );
    if ( frame < 59 ) {
      assert.deepEqual( announcer.spoken, [], `not yet spoken after frame ${frame + 1}` );
    }
  }
  assert.deepEqual( announcer.spoken, [ 'kept fresh' ], 'spoken on exactly the sixtieth frame in the queue' );

  queue.dispose();
} );
