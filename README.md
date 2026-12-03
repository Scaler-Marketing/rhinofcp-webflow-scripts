# rhinofcp-webflow-scripts

Front-end scripts for the Rhino FCP Webflow site, served through jsDelivr.

| File | What it does |
|---|---|
| `navbar-v0.js` | Navbar V0: desktop hover dropdowns, mobile menu animation/accordions, current-page highlight |

## Use in Webflow

Load a **pinned tag**, never `@latest` (jsDelivr caches `@latest` unpredictably):

```html
<script src="https://cdn.jsdelivr.net/gh/Scaler-Marketing/rhinofcp-webflow-scripts@v1.0.0/navbar-v0.js" defer></script>
```

## Releasing a change

1. Edit the file, commit.
2. Tag a new version: `git tag v1.0.1 && git push --tags`.
3. Update the version in the Webflow embed and publish.

The master copy lives in the (private) project repo under `webflow-code/`; this repo holds release copies only.
