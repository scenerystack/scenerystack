document$.subscribe( async () => {
  // Pages with only an iframe (such as the homepage) do not need SceneryStack in the parent document.
  const examples = document.querySelectorAll( '.sandbox-example[data-example]' );
  if ( examples.length === 0 ) {
    return;
  }

  examples.forEach( async div => {
    if ( div.dataset.initialized ) {
      return;
    }

    div.dataset.initialized = 'true';

    const module = await import( div.dataset.example );

    if ( typeof module.initialize === 'function' ) {
      module.initialize( div );
    }
  } );

  // Mkdocs material seems to be wiping away our CSS. Add it back.
  // See https://github.com/scenerystack/community/issues/130
  const module = await import( '/lib/scenerystack.esm.min.js' );
  module.reapplyGlobalStyle();
} );