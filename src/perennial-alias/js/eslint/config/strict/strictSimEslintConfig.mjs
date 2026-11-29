// Copyright 2026, University of Colorado Boulder

/**
 * The strict sim ESLint configuration: the rules PhET holds a NEW sim's implementation to from the start, beyond the
 * shared sim configuration. Each rule here is one the shared configuration leaves off because published sims and
 * common code do not yet satisfy it everywhere, and holding every repo to it is a decision for the team. A sim with no
 * legacy code of its own loses nothing by adopting them all, and an autonomous developer is refused by the linter where
 * a human would only be discouraged in review.
 *
 * A sim adopts it by spreading it after the shared sim configuration in its own eslint.config.mjs, as simula-rasa does,
 * so every sim created from that template is strict from birth and stays strict after it lands in main. A sim with
 * legacy code that does not yet satisfy a rule simply does not adopt this, or spreads only the rule files it passes.
 * To measure a legacy sim's distance from the rules, add the spread locally and lint.
 *
 * Each rule has its own file beside this one, with the reasoning that put it here.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 */

import alignMultilineOperandsConfig from './alignMultilineOperandsConfig.mjs';
import fieldsBeforeConstructorConfig from './fieldsBeforeConstructorConfig.mjs';
import forbidUnitStringsConfig from './forbidUnitStringsConfig.mjs';
import forbidUnusedPrivateMembersConfig from './forbidUnusedPrivateMembersConfig.mjs';
import maxParamsConfig from './maxParamsConfig.mjs';
import preferNullishCoalescingConfig from './preferNullishCoalescingConfig.mjs';
import preferReadonlyConfig from './preferReadonlyConfig.mjs';

export default [
  ...forbidUnitStringsConfig,
  ...forbidUnusedPrivateMembersConfig,
  ...alignMultilineOperandsConfig,
  ...maxParamsConfig,
  ...preferNullishCoalescingConfig,
  ...preferReadonlyConfig,
  ...fieldsBeforeConstructorConfig
];
