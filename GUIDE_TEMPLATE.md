# Writing a Java guidance reference

Start with a realistic request and an error the agent might make. Check the entrypoint and related guides for overlapping advice. Keep a reminder only if it changes a decision or exposes an overlooked risk.

```markdown
# <Domain>

## <Decision or risk>

- <Describe the triggering condition and the evidence to inspect.>
- <Ask what would fail under a plausible counterexample. Include a short verified fact when needed.>
```

Choose the form that fits each reminder. Use questions for reasoning gaps, a precise API or release boundary for factual traps, and decision criteria for trade-offs. State mandatory constraints directly with their conditions. Verify version-sensitive claims against primary documentation.

Publish the English Markdown and matching `*_CN.skill` under `skills/java-guidance/references/` without frontmatter. Mirror topic order and bullet order. Check translations for equivalent conditions, guarantees and exceptions.

Link the guide from both entrypoints using a decision that warrants reading it. Add a realistic prompt and observable expectations in `tests/evals/behavior-cases.json`. Run `node --test tests/*.test.mjs` for structural checks. Evaluate model behavior separately.
