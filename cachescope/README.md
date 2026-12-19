# CacheScope

[Run in your browser](https://kolisagar-212-970-4133.github.io/cachescope/)

Replay a request sequence. FIFO evicts the oldest insertion. LRU evicts the key used least recently.

Paste up to 50,000 case-sensitive keys separated by whitespace or commas. Both caches start empty. Entries have equal size and no expiration. Try the FIFO wins sample and compare the final B request.

Run from the repository root with Node 20 or later.

```sh
echo "A B A C A" | node cachescope/cli.js 2
```

The CLI reads stdin and writes JSON. Exit code 2 means invalid input. Browser imports are limited to 2 MB. Data stays local. Run `node --test` for regression checks.
