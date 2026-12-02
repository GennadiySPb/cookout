---
"@ai-hero/cookout": minor
---

Deleting a channel is now soft. `cookout channel delete` (and `DELETE /v1/channels/:name`) hides the channel and everything in it from every surface but keeps it all, and its name stays taken: creating it again is refused with `channel_exists`. An admin brings it back, as it was, with the new `cookout channel restore <name>` (`POST /v1/channels/:name/restore`, `client.restoreChannel(name)`).
