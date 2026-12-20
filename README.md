# HY-GUARD Field Tools | Pilot

[Open the public HY-GUARD Field Tools pilot](https://joehayman1-droid.github.io/HY-GUARD-FIELD-TOOLS/). This is the link to share with testers. The pilot does not replace either standalone tool.

## What is in the pilot

- **HY-GUARD EXCLUSION Pest Blok:** the existing strip and rib insert selectors and reference images, with a shared order handoff. The saved quantity is the quantity shown on the calculator, not a separate recomputation.
- **Chimney Caps:** the existing Draft King and Big Top catalog paths. Big Top subtracts **4 inches from each overall crown dimension (2 inches per side)** for the screen-to-screen limit. For example, 24 × 18 in gives a 20 × 14 in maximum screen target. A displayed catalog candidate is not a fit or installation approval; verify flue coverage and mounting conditions. The screen rule is not a fastener setback.
- **Job Summary:** optional job reference, results from either tool, and up to four compressed photos. Copy shares text; Print / Save PDF creates a branded file with photos for native sharing, printing, or downloading. The PDF is built locally and works offline when cached. The pinned jsPDF 4.2.1 distribution is bundled under its MIT license in assets/vendor. The workspace is retained locally in the browser, not transmitted to a service. Clear it before leaving a shared device.
- **Offline:** after the home screen says the core tools are cached, subsequent opens of those routes can work without a connection. The first visit requires HTTPS or localhost. Browser policies can clear stored jobs or caches. Train with no real customer details until company privacy policy and device behavior are confirmed.

## Brand assets

The original HY-GUARD EXCLUSION® lockup from the existing tools is used unmodified, always on a white background in the shared header and job printout. This pilot uses colors matched visually to that artwork (logo red, white, and neutral charcoal), with an accessible darker red for controls. Chimney Caps appears first, then HY-GUARD EXCLUSION Pest Blok. All screens use the same shell, locally available type, SVG line icon style, and device-local appearance preference. Use any newer internal brand standards received from HY-C Marketing as the source of truth before public release.

## Preview on a computer

From the directory that contains this README:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`. Opening the files directly will not exercise service worker, clipboard, or reliable cross-page storage behavior.

## GitHub Pages deployment

The public pilot is hosted from `main` at the repository root. Use sample job details only. Do not commit customer data or secrets.

Check the deployed URL and both subpaths. Confirm the offline ready label, then reopen the shell and each tool in airplane mode. Prior cache versions are scoped to this app; change the service worker cache key when core files change.

## Tests and rollout gate

`tests/smoke.py` serves the app under a repository-style subpath and exercises calculator and job actions with Playwright. Tests cover the app, not the correctness of the underlying manufacturer's catalog tables or site conditions. Before mass rollout, have a HY-C technical reviewer approve the SKU/fit matrix, have a few technicians try real job workflows, and test on physical iPhone and Android devices, including photo formats and the native print/share experience. Keep the original QR codes live during the pilot.

Source baselines: public `joehayman1-droid/PestBlokTool` and `joehayman1-droid/ChimneyCapTool` `main/index.html`. The original tools and their repositories are not modified by deploying this package.
