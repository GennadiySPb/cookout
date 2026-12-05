---
"@ai-hero/cookout": patch
---

The web UI's session cookie now lasts as long as its Login does unused (90 days), renewed on each page load, instead of ending when the browser closes, so a web Login no longer ends far sooner than a terminal one.
