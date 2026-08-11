// Copyright 2026, University of Colorado Boulder

/**
 * soundEventEmitter is a lightweight, always-on observation channel that announces each sound-generator
 * play request. It exists so that testing and instrumentation facilities (e.g. an automated test harness)
 * can observe WHAT the sim requested to play — including in headless environments where the browser keeps
 * the AudioContext suspended — without any effect on sound production.
 *
 * No events are recorded here: an emitter retains only its listeners, so in a normal sim run (zero
 * listeners) there is no memory footprint and no per-play allocation — SoundGenerator.notifySoundEvent
 * guards emission behind hasListeners(). An observer that wants a transcript adds a listener and owns its
 * own recording.
 *
 * See https://github.com/phetsims/quantum-wave-interference/issues/329 for the motivating design-testing
 * use case.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import TinyEmitter from '../../axon/js/TinyEmitter.js';
import tambo from './tambo.js';

export type SoundPlayEvent = {

  // The modulify-embedded, fully path-namespaced identifier of the played sound asset, e.g.
  // 'tambo/sounds/brightMarimba_mp3' — see WrappedAudioBuffer.name. Null for artifacts generated before
  // names were embedded.
  soundName: string | null;

  // The concrete SoundGenerator subclass name, e.g. 'PrecipitateSoundGenerator'. Minified in built sims,
  // so observers should prefer soundName where possible.
  generatorName: string;

  // The playback rate the sound was requested at, 1 = normal speed.
  playbackRate: number;

  // The requesting generator's output level at the time of the request.
  outputLevel: number;

  // The selection value for value-mapped generators (MultiClip), else null.
  value: unknown;
};

const soundEventEmitter = new TinyEmitter<[ SoundPlayEvent ]>();

// Registered on the namespace deliberately: external observers (e.g. a test harness driving the sim in an
// iframe) can only reach this channel via window.phet.tambo.soundEventEmitter — being window-reachable is
// the module's purpose, unlike the cruft registrations removed in phetsims/phet-core#100.
tambo.register( 'soundEventEmitter', soundEventEmitter ); // eslint-disable-line phet/bad-sim-text
export default soundEventEmitter;
