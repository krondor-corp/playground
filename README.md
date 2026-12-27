# playground
A silly static-site Rube Goldberg machine: components in a chain, each
triggering the next, started by a big Start button.

## Open it
No build step. Open `index.html` in a browser (`file://` works). Press
**Start** to emit `start`; **Reset** puts every component back to `waiting`.

To add a component, see [components/README.md](components/README.md).

## Hosting on GitHub Pages
The site is plain static files at the repo root, so no workflow is needed:
in the repo's **Settings > Pages**, choose "Deploy from a branch", branch
`main`, folder `/ (root)`. It will be served at
`https://krondor-corp.github.io/playground/`. (Pages on a free plan needs the
repo to be public.) All asset paths are relative, so the subpath works.
