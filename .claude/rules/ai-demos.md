---
paths:
  - "*/index.html"
---

# AI demos — the shared AI backend is retired

The shared AI backend that earlier demos called for model output was retired on 2026-12-19 and is not coming back. Demos make no AI or LLM calls: nothing in this repository talks to a model server.

- Do not add a model call, a key field, or a "live mode" toggle to a demo.
- A demo that shows model-style output ships canned or precomputed output that works with no network, and labels it as an example (an "예시 모드" / "demo mode" pill or note), never as a live result.
- Where a demo needs real server-side state, use a PocketBase backend (see `pocketbase.md`), not a model proxy.

Earlier plans and specs under `docs/superpowers/` describe the retired backend as it was built at the time. They are history, not instructions.
