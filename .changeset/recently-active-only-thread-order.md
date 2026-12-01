---
"@ai-hero/cookout": minor
---

A channel lists its threads by recent activity, the most recently active last, and that is the only order: a reply moves its thread to the end. Page on with the answer's `cursor`.

**Breaking:** the `sort` option is removed: `ListMessagesQuery.sort`, the `ThreadSort` type, the HTTP `sort` parameter on `GET /v1/channels/:name/messages`, and `cookout message list --sort` (with `posted`, `active` and `least-active`). `cookout message list --before` is removed too. `cookout search --sort` is unchanged.
