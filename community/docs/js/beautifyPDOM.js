import '/lib/js-beautify/beautify-html.js';

export const beautifyPDOM = pdomHTML => {
  let html = html_beautify( pdomHTML, {
    indent_size: 2,
    inline: [],
    unformatted: []
  } );

  for ( const attribute of [
    'class',
    'data-unique-id',
    'data-exclude-from-input',
    'data-focusable',
    'style',
    'id',
    'for',
    'aria-labelledby'
  ] ) {
    html = html.replace( new RegExp( ` ${ attribute }="[^"]+"`, 'g' ), '' );
  }

  return html;
};