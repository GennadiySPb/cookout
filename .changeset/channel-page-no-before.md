---
"@ai-hero/cookout": minor
---

**Breaking:** a channel page no longer takes `before`. `ListMessagesQuery.before` is removed from the SDK's `listMessages`, and `GET /v1/channels/:name/messages` ignores a `before` parameter, like any unknown one, so the page is the most recently active threads; page on with `cursor`. The Inbox history's `before` and search's `before:` filter are unchanged.
