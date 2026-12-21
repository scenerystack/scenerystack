# Copyright 2026, University of Colorado Boulder

"""
The API pages are generated from the library source when the site is built, so they are not in the repository and have
nothing to edit or view there. This removes the "Edit this page" and "View source of this page" links from them.

See js/docs/generateSceneryStackDocumentation.ts and https://github.com/phetsims/totality/issues/927

@author Sam Reid (PhET Interactive Simulations)
"""

GENERATED_PREFIX = 'reference/api/'


def on_pre_page(page, config, files):
    if page.file.src_uri.startswith(GENERATED_PREFIX):
        page.edit_url = None
    return page
