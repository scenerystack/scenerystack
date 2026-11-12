// Copyright 2024-2026, University of Colorado Boulder
/**
 * Collection of usable types for build tools
 *
 * @author Michael Kauzmann (PhET Interactive Simulations)
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

// Directories at the top level of totality can be categorized by a narrowing type, (sim/runnable/dependency/directory).
// Every simulation is a runnable. Every runnable is a dependency. Every dependency is a directory.

// Name of a "simulation" (internal name of a PhET publishable simulation), e.g. "acid-base-solutions"
export type Sim = string;

// Name of a "runnable" package (has a <runnable>_en.html and can by built/deployed), but it might be something internal
// like "scenery-phet" where the output is meant for testing or showing features. All simulations are runnables.
export type Runnable = string;

// Name of a "dependency" directory, e.g. "scenery" - Has code and a package.json. Every runnable is a dependency.
export type Dependency = string;

// Name of a "project" (currently at the top-level of totality, but likely to be moved in the future),
// e.g. "qa". Every dependency is a project, but others (like "qa") will exist that aren't dependencies and don't
// have the traditional code or package.json
export type Project = string;

// Name of a true "repository" that is still maintained outside of the totality monorepo, e.g. "yotta"
export type NonTotalityRepo = string;
// TODO: new perennial data lists, https://github.com/phetsims/totality/issues/140

export type Repo = string; // NOTE: ONLY use this for actual repos (not directories in totality, etc.)
export type SHA = string;
export type Branch = string; // for release branches or otherwise, should always be a fully-qualified totality branch name, e.g. 'releases/acid-base-solutions/1.3'
export type BranchVersion = string; // for release branches, e.g. '1.3' or '1.3-phetio'
export type BranchOrSHA = Branch | SHA; // for cases where we can allow either

export type BuildServerTarget = 'dev' | 'production';
export type VersionString = string; // SimVersion-compatible string
export type FullStringKey = string; // including the require.js namespace, e.g. 'JOIST/foo.bar'
export type PartialStringKey = string; // not including the require.js namespace, e.g. 'foo.bar'
export type Locale = string;

export type LocalesStringSpecifier = '*' | string; // either '*', or a comma-separated list of locale codes, e.g. 'en,es,fr'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type IntentionalPerennialAny = any;

export type LaunchpadOptions = {
  port?: number;
  server?: boolean;
  cors?: boolean;
  cacheModulification?: boolean;
  logLevel?: string;
  clientBuild?: string; // 'development' | 'production' | 'none' — front-end build produced at server startup
};

export type StringMap = Record<Locale, Record<FullStringKey, string>>;
export type InversedStringMap = Record<FullStringKey, Record<Locale, string>>;

export type EnglishStringsJSONLeaf = {
  value: string;
  _comment?: string;
  deprecated?: true;
  simMetadata?: {
    phetioReadOnly?: boolean;
  };
};

export type EnglishStringsJSON = {
  [key: PartialStringKey]: EnglishStringsJSONLeaf | EnglishStringsJSON;
};

export type LocaleData = Record<Locale, {
  englishName: string;
  localizedName: string;
  direction: 'rtl' | 'ltr';
  bcp47: string;
  locale3?: string;
  fallbackLocales?: Locale[];
}>;

export type PackageJSON = {
  name: string;
  version: string;
  phet?: {
    runnable?: boolean;
    simulation?: boolean;
    published?: boolean;
    generatedUnitTests?: boolean;
    supportsOutputJS?: boolean;
    requireJSNamespace?: string;
    'phet-io'?: {
      compareDesignedAPIChanges?: boolean;
      wrappers?: string[];
      validation?: boolean;
    };
    supportedBrands?: string[];
    ignoreForAutomatedMaintenanceReleases?: boolean;

    // repositories this sim depends on beyond the set chipper/build.json gives every sim, e.g. bamboo or vegas
    phetLibs?: string[];

    // fully-qualified string keys for each screen name, so that the build-server/website can parse it out and use it
    screenNameKeys?: FullStringKey[];

    // the start of a fully-qualified string key for this repo, e.g. 'JOIST'.
    requirejsNamespace?: string;

    readmeCreatedManually?: boolean;

    simFeatures?: {
      supportsGestureControl?: boolean;
      supportsInteractiveDescription?: boolean;
      supportsVoicing?: boolean;
      supportsCoreVoicing?: boolean;
      supportsInteractiveHighlights?: boolean;
      supportsSound?: boolean;
      supportsExtraSound?: boolean;
      supportsDynamicLocale?: boolean;
      supportsPanAndZoom?: boolean;
      colorProfiles?: string[];
      supportedRegionsAndCultures?: string[];
      defaultRegionAndCulture?: string;
      preventMultitouch?: boolean;
      interruptMultitouch?: boolean;
      preventMultipress?: boolean;

      // Potentially older variants that we need to parse out
      supportsDescription?: boolean; // @deprecated
    };
    chipperSupportsOutputJSGruntTasks?: boolean;

    // Potentially older variants that we need to parse out
    supportsInteractiveDescriptions?: boolean; // @deprecated
    supportsInteractiveDescription?: boolean; // @deprecated
    accessible?: boolean; // @deprecated
  };
};

export type BuildInfoJSON = {
  name: string; // name of the "repo"/sim
  version: string; // SimVersion-compatible string
  date: string; // ISO8601
  totalitySHA: SHA; // main totality commit
  babelSHA: SHA; // since we check out babel separately, we'll record the SHA of the babel repo here
  dependencyDirectories: string[]; // e.g. [ <sim-repo>, 'scenery', 'sun', ... ]
};

export type BuildLocalJSON = {
  devUsername?: string;
  buildServerAuthorizationCode?: string;
  phetDevGitHubAccessToken?: string;
  developerGithubAccessToken?: string;
  developerGithubUsername?: string;
  slackBotToken?: string;
  slackSigningSecret?: string;
  launchpadOptions?: LaunchpadOptions;
  devDeployServer?: string;
  devJumpHost?: string;
  devDeployPath?: string;
  decafDeployPath?: string;
  buildServerNotifyEmail?: string | null;
  productionServerURL?: string;
  babelBranch?: string;
  worktreesDirectory?: string;
  maintenanceWorktreeDirectory?: string;
  brands?: string[];
  hookPreCommit?: Record<string, boolean>;
  isPhetTeamMember?: boolean;

  // Who is accountable for code that tooling generates on this developer's behalf (e.g. the @author attribution a
  // design-lab run writes into every generated source file), as "Sam Reid", "reids@colorado.edu",
  // "PhET Interactive Simulations".
  authorName?: string;
  authorEmail?: string;
  authorAffiliation?: string;

  // The HTTP basic authentication login of the machine user that end-to-end tests sign in as on the Design Lab
  // website, see design-lab/test/e2e.
  // TO GET CREDENTIALS, see the credential Google doc
  designLabMachinePassword?: string;
};

// Dropping support for 1.0 and 2.0 since we need to work off of totality. Will be able to or (|) to add future versions
export type SupportedBuildServerVersion = '3.0';
export type SupportedBuildServerBrand = 'phet' | 'phet-io';

// Items common to both the build request API and internal sim-deployment task objects
export type BuildServerAPIData = {
  // lower case simulation name used for creating files/directories
  simName: Sim;

  // sim version identifier string
  versionString: VersionString;

  branchVersion: BranchVersion;

  // '*' or comma separated list of locale codes
  locales: LocalesStringSpecifier;

  totalitySHA: SHA;

  // deployment targets, subset of [ 'dev', 'production' ]
  servers: BuildServerTarget[];

  // deployment brands
  brands: SupportedBuildServerBrand[];

  // used for sending notifications about success/failure
  email?: string;

  // rosetta user id for adding translators to the website
  userId?: string;

  // If true, this will presumably(?) just deploy images and do nothing else.
  deployImages?: boolean;

  // If true, build exactly totalitySHA, which must be on the release branch. If false or missing, build the published
  // version of the release branch, whose SHA must match totalitySHA, and only deploy to production.
  buildFromSHA?: boolean;
};

export type BuildServerSimTask = {
  type: 'sim';
  api: SupportedBuildServerVersion;
} & BuildServerAPIData;

export type BuildServerDeployImagesTask = {
  type: 'deployImages';

  simName?: Sim;
  versionString?: VersionString;
};

export type BuildServerTask = {
  ////// Internally-set options during tracking (persistentQueue)
  enqueueTime?: string;
  startTime?: string;
} & ( BuildServerSimTask | BuildServerDeployImagesTask );

export type BuildServerRequest3_0 = {
  api: '3.0';
  authorizationCode: string;
} & BuildServerAPIData;

// Will be able to or (|) in future versions
export type BuildServerRequest = BuildServerRequest3_0;
