// Copyright 2025-2026, University of Colorado Boulder

// Because it doesn't like scenerystack URLs
/* eslint-disable phet/todo-should-have-issue */

/**
 * Write documentation into the community docs system, in the community directory of this project.
 *
 * Everything this writes is build output and is not checked in: the API pages (docs/reference/api), the link
 * definitions that other pages include (docs/snippets/api-reference-snippets.md), and mkdocs.generated.yml, which is
 * mkdocs.yml with the API pages added to its navigation. Build the site from that file:
 *
 * mkdocs build -f mkdocs.generated.yml
 *
 * See https://github.com/phetsims/totality/issues/927
 *
 * @author Jonathan Olson (PhET Interactive Simulations)
 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import { rimraf } from 'rimraf';
import ts from 'typescript';
import { docToMarkdown } from './docToMarkdown.js';
import { Documentation, extractDoc } from './extractDoc.js';
import { externalDocumentationURLs } from '../data/externalDocumentationURLs.js';

// The checked-in configuration of the site, and the copy this writes, which adds the API pages to the navigation
const MKDOCS_SOURCE = 'community/mkdocs.yml';
const MKDOCS_GENERATED = 'community/mkdocs.generated.yml';

// NOTE: This is the order of entry points in documentation
const entryPoints = [
  'alpenglow',
  'axon',
  'assert',
  'bamboo',
  'brand',
  'chipper',
  'dot',
  'init',
  'joist',
  'kite',
  'mobius',
  'mobius-sim',
  'nitroglycerin',
  'perennial',
  'phet-core',
  'phetcommon',
  'query-string-machine',
  'scenery',
  'scenery-phet',
  'sim',
  'splash',
  'sun',
  'tambo',
  'tandem',
  'tappi',
  'twixt',
  'utterance-queue',
  'vegas'
] as const;

const KEYWORD_LIST = [
  'null', 'undefined', 'this', 'number', 'string', 'boolean', 'unknown', 'any', 'bigint', 'symbol', 'never', 'void'
];

export type ExportEntry = {
  module: string;
  importName: string;
};
export type ExportMap = Record<string, ExportEntry>;
export type EntryPoint = string;
export type Module = string;

export const generateSceneryStackDocumentation = async (): Promise<void> => {

  const resolveModule = ( module: Module ): string => {
    // We always specify the '.js' suffix, but we might be reading a '.ts' file
    const jsModule = module.replace( /\.ts$/, '.js' );
    const tsModule = module.replace( /\.js$/, '.ts' );

    const jsExists = fs.existsSync( `./build/src/${jsModule}` );
    const tsExists = fs.existsSync( `./build/src/${tsModule}` );

    if ( jsExists === tsExists ) {
      throw new Error( `JS/TS not found or both found for ${jsModule} and ${tsModule}` );
    }

    return jsExists ? jsModule : tsModule;
  };

  const loadModuleAsString = ( module: Module ): string => {
    return fs.readFileSync( `./build/src/${resolveModule( module )}`, 'utf-8' );
  };

  const getModulesFromExportMap = ( exportMap: ExportMap ): Module[] => {
    const modules: Module[] = [];

    for ( const key of Object.keys( exportMap ) ) {
      const entry = exportMap[ key ];

      if ( !modules.includes( entry.module ) ) {
        modules.push( entry.module );
      }
    }

    return modules;
  };

  const subsetExportMapWithModule = ( exportMap: ExportMap, module: Module ): ExportMap => {
    const subsetExportMap: ExportMap = {};

    for ( const key of Object.keys( exportMap ) ) {
      const entry = exportMap[ key ];

      if ( entry.module === module ) {
        subsetExportMap[ key ] = entry;
      }
    }

    return subsetExportMap;
  };

  const getImportExport = ( sourceFilePath: Module, tsSourceFile: ts.SourceFile ): {
    referencedFiles: string[];
    exportMap: ExportMap;
  } => {
    const referencedFiles: string[] = [];
    const exportMap: ExportMap = {};

    // Filter out top-level requires
    const isRawModuleIncluded = ( module: string ): boolean => {
      return module.startsWith( '.' );
    };

    const mapModule = ( module: string ): Module => {
      return path.normalize( `${path.dirname( sourceFilePath )}/${module}` ).replace( /^\.\//, '' ).replaceAll( path.sep, '/' );
    };

    const visit = ( node: ts.Node ) => {
      // Handle import statements
      if ( ts.isImportDeclaration( node ) && node.moduleSpecifier ) {
        const moduleName = node.moduleSpecifier.getText().replace( /['"]/g, '' );

        if ( isRawModuleIncluded( moduleName ) ) {
          const mappedModuleName = mapModule( moduleName );
          if ( !referencedFiles.includes( mappedModuleName ) ) {
            referencedFiles.push( mappedModuleName );
          }
        }
      }

      // Handle export statements with "from"
      if ( ts.isExportDeclaration( node ) && node.moduleSpecifier ) {
        const moduleName = node.moduleSpecifier.getText().replace( /['"]/g, '' );

        if ( isRawModuleIncluded( moduleName ) ) {
          const mappedModuleName = mapModule( moduleName );
          if ( !referencedFiles.includes( mappedModuleName ) ) {
            referencedFiles.push( mappedModuleName );
          }

          if ( node.exportClause ) {
            if ( ts.isNamedExports( node.exportClause ) ) {
              for ( const element of node.exportClause.elements ) {
                const exportedName = element.name.getText();
                const originalName = element.propertyName ? element.propertyName.getText() : exportedName;
                exportMap[ exportedName ] = { module: mappedModuleName, importName: originalName };
              }
            }
          }
          else {
            // exports everything!
            exportMap[ '*' ] = { module: mappedModuleName, importName: '*' };
          }
        }
      }

      // Recursively visit child nodes
      ts.forEachChild( node, visit );
    };

    visit( tsSourceFile );

    return {
      referencedFiles: referencedFiles,
      exportMap: exportMap
    };
  };

  const entryPointModules: Module[] = entryPoints.map( entryPoint => `${entryPoint}.ts` );

  const scannedModules: Module[] = [];
  const pendingModules = [ ...entryPointModules ]; // COPY!
  const exportMaps: Record<Module, ExportMap> = {};
  const docMap: Record<Module, Documentation> = {};

  while ( pendingModules.length ) {
    const currentModule = pendingModules.pop()!;

    scannedModules.push( currentModule );

    const sourceCode = loadModuleAsString( currentModule );

    const modulePath = resolveModule( currentModule );

    const sourceAST = ts.createSourceFile(
      modulePath,
      sourceCode,
      ts.ScriptTarget.ESNext,
      true
    );

    docMap[ currentModule ] = extractDoc( sourceCode, modulePath, sourceAST );

    const importExport = getImportExport( currentModule, sourceAST );

    for ( const file of importExport.referencedFiles ) {
      if ( !scannedModules.includes( file ) && !pendingModules.includes( file ) ) {
        pendingModules.push( file );
      }
    }

    exportMaps[ currentModule ] = importExport.exportMap;
  }

  scannedModules.sort();

  const getResolvedExportEntry = ( module: Module, exportName: string ): ExportEntry => {
    if ( exportMaps[ module ][ exportName ] ) {
      const entry = exportMaps[ module ][ exportName ];

      // follow re-exports
      return getResolvedExportEntry( entry.module, entry.importName );
    }
    else if ( exportMaps[ module ][ '*' ] ) {
      const entry = exportMaps[ module ][ '*' ];

      // follow * to the next module
      return getResolvedExportEntry( entry.module, exportName );
    }
    else {
      // Presumably the export originates from this module
      return {
        module: module,
        importName: exportName
      };
    }
  };

  const getResolvedExportMap = ( module: string ): ExportMap => {
    const exportMap: ExportMap = {};

    for ( const externalName of Object.keys( exportMaps[ module ] ) ) {
      const entry = exportMaps[ module ][ externalName ];

      if ( externalName === '*' ) {
        // TODO: OH NO, this will go badly if it is defined just in this tile
        const starMap = getResolvedExportMap( entry.module );

        for ( const key in starMap ) {
          if ( key !== 'default' ) {
            if ( exportMap[ key ] ) {
              throw new Error( `duplicate export name ${externalName} from *` );
            }

            exportMap[ key ] = starMap[ key ];
          }
        }
      }
      else {
        if ( exportMap[ externalName ] ) {
          throw new Error( `duplicate export name ${externalName}` );
        }
        exportMap[ externalName ] = getResolvedExportEntry( entry.module, entry.importName );
      }
    }

    return exportMap;
  };

  const resolvedExportMaps: Record<EntryPoint, ExportMap> = {};

  const globalExportMap: ExportMap = {};

  for ( const entryPoint of entryPoints ) {
    const exportMap = getResolvedExportMap( `${entryPoint}.ts` );
    resolvedExportMaps[ entryPoint ] = exportMap;

    for ( const key of Object.keys( exportMap ) ) {
      if ( key !== 'default' ) {
        if ( globalExportMap[ key ] ) {
          throw new Error( `duplicate export name ${key}` );
        }
        globalExportMap[ key ] = exportMap[ key ];
      }
    }
  }

  const getPageName = ( entryPoint: EntryPoint, module: Module ): string => {
    const exportMap = resolvedExportMaps[ entryPoint ];
    const moduleExportMap = subsetExportMapWithModule( exportMap, module );
    return Object.keys( moduleExportMap ).find( key => moduleExportMap[ key ].importName === 'default' ) ?? path.basename( module ).replace( /\.[tj]s$/, '' );
  };

  const getURLForName = ( name: string ): string | null => {
    const entryPoint = entryPoints.find( entryPoint => Object.hasOwn( resolvedExportMaps[ entryPoint ], name ) );
    if ( entryPoint ) {
      const sourceModule = resolvedExportMaps[ entryPoint ][ name ].module;
      const page = `../${entryPoint}/${getPageName( entryPoint, resolvedExportMaps[ entryPoint ][ name ].module )}.md`;

      // TODO: This detection isn't working. Carousel + CarouselOptions is example
      const isSameName = name === getPageName( entryPoint, sourceModule );

      return `${page}${isSameName ? '' : `#${name}`}`;
    }
    else if ( externalDocumentationURLs[ name ] ) {
      return externalDocumentationURLs[ name ];
    }
    else {
      return null;
    }
  };

  const wrapNameString = ( name: string, string: string = name ): string => {
    const url = getURLForName( name );

    if ( url ) {
      return `[${string}](${url})`;
    }
    else if ( KEYWORD_LIST.includes( name ) ) {
      // NOTE: In the future, can we get this working with accent colors that are more built-in?
      return `<span style="color: hsla(calc(var(--md-hue) + 180deg),80%,40%,1);">${string}</span>`;
    }
    else {
      return string;
    }
  };

  let navYAML = '';
  let apiSnippetsMarkdown = Object.keys( externalDocumentationURLs ).map( name => {
    const url = externalDocumentationURLs[ name ];
    return `[${name}]: ${url}`;
  } ).join( os.EOL ) + os.EOL;

  for ( const entryPoint of entryPoints ) {

    navYAML += `      - ${entryPoint}:${os.EOL}`;

    const exportMap = resolvedExportMaps[ entryPoint ];

    const modules = getModulesFromExportMap( exportMap );

    // Sort with "stripped" names
    modules.sort( ( a, b ) => {
      return a.replace( /^.*\//g, '' ).localeCompare( b.replace( /^.*\//g, '' ) );
    } );

    // Wipe directory and recreate
    await rimraf( `community/docs/reference/api/${entryPoint}` );
    fs.mkdirSync( `community/docs/reference/api/${entryPoint}`, { recursive: true } );

    for ( const module of modules ) {

      const pageName = getPageName( entryPoint, module );

      navYAML += `        - ${pageName}: reference/api/${entryPoint}/${pageName}.md${os.EOL}`;
      apiSnippetsMarkdown += `[${pageName}]: /reference/api/${entryPoint}/${pageName}/${os.EOL}`;

      const moduleExportMap = subsetExportMapWithModule( exportMap, module );

      console.log( `${entryPoint}/${pageName}.md` );
      // TODO: just log missing exports!

      const markdown = docToMarkdown( docMap[ module ], moduleExportMap, entryPoint, pageName, wrapNameString, getURLForName );

      fs.writeFileSync( `community/docs/reference/api/${entryPoint}/${pageName}.md`, markdown );
    }
  }

  // The checked-in mkdocs.yml marks where the API pages go in the navigation, with nothing between the two markers.
  const mkdocsYAML = fs.readFileSync( MKDOCS_SOURCE, 'utf-8' );

  const beforeString = `### AUTO-GENERATE BELOW${os.EOL}`;
  const afterString = `### AUTO-GENERATE ABOVE${os.EOL}`;

  const beforeIndex = mkdocsYAML.indexOf( beforeString );
  const afterIndex = mkdocsYAML.indexOf( afterString );

  if ( beforeIndex === -1 || afterIndex === -1 || afterIndex < beforeIndex ) {
    throw new Error( `Could not find the AUTO-GENERATE markers in ${MKDOCS_SOURCE}` );
  }
  if ( mkdocsYAML.slice( beforeIndex + beforeString.length, afterIndex ).trim().length ) {
    throw new Error( `${MKDOCS_SOURCE} has content between the AUTO-GENERATE markers. The API pages are not checked in.` );
  }

  const generatedHeader = `# GENERATED by npm run generate-documentation from mkdocs.yml. Do not edit, and do not check in.${os.EOL}`;
  const apiNavYAML = `    - API:${os.EOL}${navYAML}`;

  fs.writeFileSync( MKDOCS_GENERATED, generatedHeader + mkdocsYAML.slice( 0, beforeIndex + beforeString.length ) + apiNavYAML + mkdocsYAML.slice( afterIndex ) );
  fs.mkdirSync( 'community/docs/snippets', { recursive: true } );
  fs.writeFileSync( 'community/docs/snippets/api-reference-snippets.md', apiSnippetsMarkdown );

  console.log( 'complete' );
};