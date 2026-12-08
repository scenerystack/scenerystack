// Copyright 2015-2026, University of Colorado Boulder

import additionalBadText from '../../phet-rules/additional-bad-text.js';
import alignMultilineOperands from '../../phet-rules/align-multiline-operands.js';
import authorAnnotation from '../../phet-rules/author-annotation.js';
import badChipperText from '../../phet-rules/bad-chipper-text.js';
import requireFluent from '../../phet-rules/require-fluent.js';
import badPhetLibraryText from '../../phet-rules/bad-phet-library-text.js';
import badSimText from '../../phet-rules/bad-sim-text.js';
import badText from '../../phet-rules/bad-text.js';
import badTypescriptText from '../../phet-rules/bad-typescript-text.js';
import copyright from '../../phet-rules/copyright.js';
import defaultExportMatchFilename from '../../phet-rules/default-export-match-filename.js';
import defaultImportMatchFilename from '../../phet-rules/default-import-match-filename.js';
import documentationBeforeImports from '../../phet-rules/documentation-before-imports.js';
import explicitMethodReturnType from '../../phet-rules/explicit-method-return-type.js';
import importStatementExtensionJs from '../../phet-rules/import-statement-extension-js.js';
import importStatementExtension from '../../phet-rules/import-statement-extension.js';
import jsxTextElementsContainMatchingClass from '../../phet-rules/jsx-text-elements-contain-matching-class.js';
import namespaceMatch from '../../phet-rules/namespace-match.js';
import noBooleanPropertyForEnabledProperty from '../../phet-rules/no-boolean-property-for-enabled-property.js';
import noHtmlConstructors from '../../phet-rules/no-html-constructors.js';
import noImportFromTasks from '../../phet-rules/no-import-from-tasks.js';
import noImportFromSpecs from '../../phet-rules/no-import-from-specs.js';
import noImportOutsideScenerystack from '../../phet-rules/no-import-outside-scenerystack.js';
import noImplementationImportInSpecs from '../../phet-rules/no-implementation-import-in-specs.js';
import noInstanceofArray from '../../phet-rules/no-instanceof-array.js';
import noScenerystackBarrelInLibrary from '../../phet-rules/no-scenerystack-barrel-in-library.js';
import scenerystackBarrelImportForm from '../../phet-rules/scenerystack-barrel-import-form.js';
import noObjectSpreadOnNonLiterals from '../../phet-rules/no-object-spread-on-non-literals.js';
import noPropertyInRequireStatement from '../../phet-rules/no-property-in-require-statement.js';
import noSimpleTypeCheckingAssertions from '../../phet-rules/no-simple-type-checking-assertions.js';
import noPartialStringPath from '../../phet-rules/no-partial-string-path.js';
import noViewImportedFromModel from '../../phet-rules/no-view-imported-from-model.js';
import phetIoObjectOptionsShouldNotPickFromPhetIoObject from '../../phet-rules/phet-io-object-options-should-not-pick-from-phet-io-object.js';
import phetObjectShorthand from '../../phet-rules/phet-object-shorthand.js';
import preferDerivedStringProperty from '../../phet-rules/prefer-derived-string-property.js';
import requirePropertySuffix from '../../phet-rules/require-property-suffix.js';
import requireStatementExtension from '../../phet-rules/require-statement-extension.js';
import requireStatementMatch from '../../phet-rules/require-statement-match.js';
import singleLineImport from '../../phet-rules/single-line-import.js';
import tandemNameShouldMatch from '../../phet-rules/tandem-name-should-match.js';
import taskKebabCase from '../../phet-rules/task-kebab-case.js';
import todoShouldHaveIssue from '../../phet-rules/todo-should-have-issue.js';
import uppercaseStaticsShouldBeReadonly from '../../phet-rules/uppercase-statics-should-be-readonly.js';
import visibilityAnnotation from '../../phet-rules/visibility-annotation.js';

/**
 * Custom PhET rules for ESLint.
 *
 * @author Sam Reid (PhET Interactive Simulations)
 * @author Michael Kauzmann (PhET Interactive Simulations)
 */
export default {
  rules: {

    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // Custom Rules
    //

    'additional-bad-text': additionalBadText,
    'bad-text': badText,
    'bad-chipper-text': badChipperText,
    'bad-phet-library-text': badPhetLibraryText,
    'bad-sim-text': badSimText,
    'require-fluent': requireFluent,
    'bad-typescript-text': badTypescriptText,

    copyright: copyright,
    // Custom rule for checking the copyright.copyright

    // Custom rule for checking TO-DOs have issues
    'todo-should-have-issue': todoShouldHaveIssue,

    // Custom rule for ensuring that images and text use scenery node
    'no-html-constructors': noHtmlConstructors,

    // Custom rule for avoiding instanceof Array.
    'no-instanceof-array': noInstanceofArray,

    // Custom rule for keeping import statements on a single line.
    'single-line-import': singleLineImport,

    // method declarations must have a visibility annotation
    'visibility-annotation': visibilityAnnotation,

    // key and value arguments to namespace.register() must match
    'namespace-match': namespaceMatch,

    // phet-specific require statement rule
    'require-statement-extension': requireStatementExtension,

    // phet-specific import statement rule
    'import-statement-extension': importStatementExtension,

    // phet-specific import statement rule
    'import-statement-extension-js': importStatementExtensionJs,

    // phet-specific require statement rule
    'require-statement-match': requireStatementMatch,

    // Require @public/@private for this.something = result;
    'no-property-in-require-statement': noPropertyInRequireStatement,

    // never allow object shorthand for properties, functions are ok.
    'phet-object-shorthand': phetObjectShorthand,

    // a default import variable name should be the same as the filename
    'default-import-match-filename': defaultImportMatchFilename,

    // Importing the view from the model, uh oh. TODO: This is still in discussion, numerous repos opt out, see: https://github.com/phetsims/chipper/issues/1385
    'no-view-imported-from-model': noViewImportedFromModel,

    // Class names should match filename when exported.
    'default-export-match-filename': defaultExportMatchFilename,

    // Use DerivedStringProperty for its PhET-iO benefits and consistency, see https://github.com/phetsims/phet-io/issues/1943
    'prefer-derived-string-property': preferDerivedStringProperty,

    // A Property with the tandem name 'enabledProperty' should be an EnabledProperty, see https://github.com/phetsims/totality/issues/873
    'no-boolean-property-for-enabled-property': noBooleanPropertyForEnabledProperty,

    // A variable or attribute name should generally match the tandem name.
    'tandem-name-should-match': tandemNameShouldMatch,

    // Each source file should list at least one author
    'author-annotation': authorAnnotation,

    // Used for the website code, do not remove!
    'jsx-text-elements-contain-matching-class': jsxTextElementsContainMatchingClass,

    // Tasks are entry points, so other code imports the modules they wrap instead
    'no-import-from-tasks': noImportFromTasks,

    // A repo's specs/ tree holds specifications and design mockups; production code must never import from one.
    'no-import-from-specs': noImportFromSpecs,
    'no-implementation-import-in-specs': noImplementationImportInSpecs,

    // SceneryStack is published and mirrored on its own, so it cannot depend on sims, sim-common code or PhET-iO.
    'no-import-outside-scenerystack': noImportOutsideScenerystack,

    // A SceneryStack library file imports other library files by path, and not from the barrel made from them.
    'no-scenerystack-barrel-in-library': noScenerystackBarrelInLibrary,

    // Code outside the SceneryStack project imports from the barrel by name, the one form that can be replaced.
    'scenerystack-barrel-import-form': scenerystackBarrelImportForm,

    // The build finds a sim's strings by reading whole string-module chains as text.
    'no-partial-string-path': noPartialStringPath,

    // Used for kebab-case convention for tasks
    'task-kebab-case': taskKebabCase,

    'documentation-before-imports': documentationBeforeImports,

    // Continuation lines of a multi-line ternary or binary expression align with the expression's first token, as the
    // PhET IDE code style lays them out. Autofixable, for code written where no IDE runs.
    'align-multiline-operands': alignMultilineOperands,

    ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
    // Type checking rules. Documentation is at the usage site below
    'no-simple-type-checking-assertions': noSimpleTypeCheckingAssertions,
    'explicit-method-return-type': explicitMethodReturnType,
    'require-property-suffix': requirePropertySuffix,
    'uppercase-statics-should-be-readonly': uppercaseStaticsShouldBeReadonly,
    'no-object-spread-on-non-literals': noObjectSpreadOnNonLiterals,
    'phet-io-object-options-should-not-pick-from-phet-io-object': phetIoObjectOptionsShouldNotPickFromPhetIoObject
    //////////////////////////////////////////////
  }
};