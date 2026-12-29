---
name: llm-feature
description: Add or change anything that calls an LLM or embeddings (chat, RAG, summaries, agents, tools). Enforces gateway, caching, quotas and mock testing.
---
# llm-feature

1. Call models **only** through the `LlmProvider` gateway (`infra/llm`). Never import a vendor SDK in a module.
2. Free-tier safety: check Redis cache first (`t:{tenant}:llm:{hash}`); enforce per-tenant quota; log tokens in/out; retry 429 with backoff; fail soft with a friendly message.
3. Prompts live in `prompts/*.ts` as versioned templates. Retrieved text is delimited and labelled untrusted.
4. Structured output ⇒ validate with a schema; retry once on invalid.
5. Tools: allow-list, tenant from context, max steps, audit log.
6. Tests use the mock provider. Add RAG cases to the eval set when retrieval changes.
7. Prefer smaller/cheaper models and shorter context by default.
