# Content licence

The lesson content — everything under `src/content/`, the prose in `docs/`, and
the screenshots — is licensed under **Creative Commons Attribution-ShareAlike
4.0 International (CC BY-SA 4.0)**.

Full text: https://creativecommons.org/licenses/by-sa/4.0/legalcode

You may share and adapt the content, including commercially, provided you:

1. **Attribute** it to this project, with a link to the repository.
2. **Share alike** — if you remix, transform or build on the content, your
   version must carry the same licence.

## Why share-alike and not plain attribution

The code is MIT so anyone can fork, host and improve it with no friction. The
content is share-alike so that the 30 days cannot be lifted wholesale and
republished behind a paywall as a closed product. Course content is the part
that took the longest to write and is the easiest to copy; the licence should
say so.

## What this does not cover

- The **code** is MIT — see `LICENSE`.
- Bundled third-party assets keep their own licences: Pyodide (MPL-2.0),
  Kokoro-82M weights (Apache-2.0), onnxruntime-web (MIT), and the Python
  standard library (PSF-2.0). `phonemizer`, pulled in by `kokoro-js`, wraps
  eSpeak NG, which is **GPL-3.0** — see `docs/SECURITY.md` before redistributing
  a bundled build.
