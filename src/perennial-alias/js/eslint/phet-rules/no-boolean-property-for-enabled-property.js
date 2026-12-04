// Copyright 2026, University of Colorado Boulder

/**
 * @fileoverview no-boolean-property-for-enabled-property
 * A boolean Property named or instrumented as 'enabledProperty' should be an EnabledProperty, not a BooleanProperty or
 * a Property<boolean>. EnabledProperty gives every enabledProperty the same PhET-iO documentation and featured status.
 *
 * This fails when `new BooleanProperty( ... )`, `new Property<boolean>( ... )` or `new Property( true )` (or false)
 * 1. is given a tandem option whose name is 'enabledProperty', written as the literal or as EnabledProperty.TANDEM_NAME:
 *      new BooleanProperty( true, { tandem: tandem.createTandem( 'enabledProperty' ) } )
 *      new BooleanProperty( true, { tandem: tandem.createTandem( EnabledProperty.TANDEM_NAME ) } )
 *      new BooleanProperty( true, { tandem: instrumented ? tandem.createTandem( 'enabledProperty' ) : Tandem.OPT_OUT } )
 * 2. or is assigned to something named exactly `enabledProperty`:
 *      const enabledProperty = new BooleanProperty( true );
 *      private readonly enabledProperty = new BooleanProperty( true );
 *      this.enabledProperty = new Property( true );
 *      { enabledProperty: new BooleanProperty( true ) }
 *
 * Other names and tandem names (like 'playEnabledProperty'), tandems that are not created in place, a DerivedProperty,
 * and a Property passed in from elsewhere do not match and are allowed.
 * See https://github.com/phetsims/totality/issues/873
 *
 * @author Agustín Vallejo (PhET Interactive Simulations)
 */

const TANDEM_NAME = 'enabledProperty';

/**
 * Returns the name of the constructor if the node is `new BooleanProperty( ... )`, `new Property<boolean>( ... )`, or
 * `new Property( true )` or `new Property( false )`, or null otherwise.
 */
const getBooleanPropertyConstructorName = node => {
  if ( node.callee.type !== 'Identifier' ) {
    return null;
  }
  if ( node.callee.name === 'BooleanProperty' ) {
    return 'BooleanProperty';
  }
  if ( node.callee.name === 'Property' ) {

    // typeArguments in @typescript-eslint v6+, typeParameters before that
    const typeArguments = node.typeArguments || node.typeParameters;
    if ( typeArguments && typeArguments.params.length === 1 && typeArguments.params[ 0 ].type === 'TSBooleanKeyword' ) {
      return 'Property<boolean>';
    }

    // new Property( true ) infers Property<boolean>
    const initialValue = node.arguments[ 0 ];
    if ( !typeArguments && initialValue && initialValue.type === 'Literal' && typeof initialValue.value === 'boolean' ) {
      return 'Property';
    }
  }
  return null;
};

/**
 * Returns the name the new expression is assigned to, as a variable, a class field, a member or variable assignment,
 * or an object literal value, or null otherwise.
 */
const getAssignedName = node => {
  const parent = node.parent;
  const getKeyName = ( key, computed ) => {
    if ( key.type === 'Identifier' && !computed ) {
      return key.name;
    }
    if ( key.type === 'PrivateIdentifier' ) {
      return key.name;
    }
    if ( key.type === 'Literal' && typeof key.value === 'string' ) {
      return key.value;
    }
    return null;
  };

  if ( parent.type === 'VariableDeclarator' && parent.init === node && parent.id.type === 'Identifier' ) {
    return parent.id.name;
  }
  if ( parent.type === 'PropertyDefinition' && parent.value === node ) {
    return getKeyName( parent.key, parent.computed );
  }
  if ( parent.type === 'AssignmentExpression' && parent.right === node && parent.operator === '=' ) {
    if ( parent.left.type === 'Identifier' ) {
      return parent.left.name;
    }
    if ( parent.left.type === 'MemberExpression' ) {
      return getKeyName( parent.left.property, parent.left.computed );
    }
  }
  if ( parent.type === 'Property' && parent.value === node ) {
    return getKeyName( parent.key, parent.computed );
  }
  return null;
};

/**
 * Whether the tandem expression can be a tandem named 'enabledProperty', that is, `something.createTandem( 'enabledProperty' )`
 * or `something.createTandem( EnabledProperty.TANDEM_NAME )`,
 * directly or as a branch of a conditional or logical expression. Only the outermost createTandem names the tandem,
 * so `tandem.createTandem( 'enabledProperty' ).createTandem( 'other' )` does not match.
 */
const isEnabledPropertyTandem = node => {
  if ( !node ) {
    return false;
  }
  if ( node.type === 'ChainExpression' || node.type === 'TSAsExpression' || node.type === 'TSNonNullExpression' ) {
    return isEnabledPropertyTandem( node.expression );
  }
  if ( node.type === 'ConditionalExpression' ) {
    return isEnabledPropertyTandem( node.consequent ) || isEnabledPropertyTandem( node.alternate );
  }
  if ( node.type === 'LogicalExpression' ) {
    return isEnabledPropertyTandem( node.left ) || isEnabledPropertyTandem( node.right );
  }
  if ( node.type === 'CallExpression' && node.callee.type === 'MemberExpression' && !node.callee.computed &&
       node.callee.property.type === 'Identifier' && node.callee.property.name === 'createTandem' ) {
    const nameArgument = node.arguments[ 0 ];
    if ( !nameArgument ) {
      return false;
    }

    // createTandem( 'enabledProperty' ) or createTandem( EnabledProperty.TANDEM_NAME )
    return ( nameArgument.type === 'Literal' && nameArgument.value === TANDEM_NAME ) ||
           ( nameArgument.type === 'MemberExpression' && !nameArgument.computed &&
             nameArgument.object.type === 'Identifier' && nameArgument.object.name === 'EnabledProperty' &&
             nameArgument.property.type === 'Identifier' && nameArgument.property.name === 'TANDEM_NAME' );
  }
  return false;
};

module.exports = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Require EnabledProperty instead of BooleanProperty or Property<boolean> for a Property named or instrumented as \'enabledProperty\''
    },
    messages: {
      useEnabledProperty: 'A Property {{reason}} should be an EnabledProperty, not a new {{constructorName}}. See https://github.com/phetsims/totality/issues/873'
    },
    schema: []
  },
  create: context => {
    return {
      NewExpression: node => {
        const constructorName = getBooleanPropertyConstructorName( node );
        if ( !constructorName ) {
          return;
        }

        const options = node.arguments[ 1 ];
        const tandemProperty = options && options.type === 'ObjectExpression' && options.properties.find( property => {
          return property.type === 'Property' && !property.computed && (
            ( property.key.type === 'Identifier' && property.key.name === 'tandem' ) ||
            ( property.key.type === 'Literal' && property.key.value === 'tandem' )
          );
        } );

        const reason = tandemProperty && isEnabledPropertyTandem( tandemProperty.value ) ? 'with the tandem name \'enabledProperty\'' :
                       getAssignedName( node ) === TANDEM_NAME ? 'named enabledProperty' :
                       null;
        if ( reason ) {
          context.report( {
            node: node,
            messageId: 'useEnabledProperty',
            data: { reason: reason, constructorName: constructorName }
          } );
        }
      }
    };
  }
};
