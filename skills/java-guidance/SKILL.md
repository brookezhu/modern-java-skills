---
name: java-guidance
description: Use when starting a Java project, designing, implementing, refactoring, testing or reviewing Java code, or writing Javadoc, API guides and engineering documentation for Java projects (JDK 8 to 21+). Skip formatting-only requests.
---

# Java engineering guidance

## Engineering principles

- **Establish the baseline.** For a new project, follow the versions, stack and constraints stated in the request; infer missing defaults sensibly and state them. For an existing project, check the module's effective build settings and nearby code, distinguishing the target Java release from the compiler JDK and verifying API families against actual dependencies.
- **Research consequential choices.** When a decision materially affects compatibility, public APIs or architecture and local evidence is insufficient, check authoritative documentation. For open design questions, consider comparable official examples or maintained GitHub projects, adapting to project scale and target versions. If external research is unavailable or out of scope, state your assumptions and proceed.
- **Align on behavior.** Before changing code, compare requirements with existing callers, tests and docs. If they conflict, confirm how to proceed instead of resolving the conflict by assumption. Keep confirmed business rules clearly separate from your own assumptions and defaults.
- **Think through failure and cleanup.** When code crosses threads, transactions or external calls, decide upfront who owns cleanup and rollback, and check what could leak, keep running or execute twice on failure, timeout or retry.

## Code quality

Apply these criteria only to the code in scope. Prioritize correctness and compatibility over existing conventions, and compatible conventions over style preferences. Do not copy existing bugs, and do not fix unrelated ones. Where no convention exists, stay consistent across similar code.

- **Dependencies.** Reuse JDK capabilities and existing dependencies when they are enough. Weigh a new dependency's benefit against compatibility and maintenance costs.
- **Package and visibility.** Place new types with the responsibility they serve. Check dependency direction before adding a package or moving code into shared utilities. Keep access as narrow as callers and frameworks allow.
- **Responsibilities.** Keep related logic together. Extract a coherent helper when a method mixes independent decisions and extraction makes the main flow clearer. Add an abstraction only when it clarifies a boundary or removes real duplication.
- **Names.** Name types, methods, variables and constants based on actual usage and the project's domain terms so a reader can immediately grasp their meaning and intent; preserve names fixed by existing contracts.
- **Javadoc and comments.** Follow local documentation habits. For new or changed public and protected APIs, document caller preconditions and behavior guarantees that the signature or inherited docs leave unclear (such as units, absent values, side effects and failure conditions), and update stale Javadoc when behavior changes. Use inline comments for non-obvious constraints or rationale, not to restate what the code already says.

## Task guidance

Combine the items that fit the request.

- **Design.** Clarify responsibilities, dependency direction and public guarantees. When several designs work, explain which constraint or trade-off drives your choice.
- **Implement.** Review the result from a caller's point of view so names, visibility, Javadoc and tests match the actual behavior. Leave unrelated cleanup out of scope.
- **Refactor.** Identify what callers rely on before changing the code. Preserve all out-of-scope behavior, including error behavior and wire or storage formats.
- **Document.** Organize around what the reader needs to do or decide. Verify examples, signatures, version requirements and failure conditions against the actual code, and label open proposals or assumptions.
- **Test.** Derive expected results from the requirement rather than mirroring the implementation. Include boundary or failure cases that would catch a real defect.
- **Review.** Do not edit files unless asked. Tie each finding to location, trigger, impact and a focused fix, separating confirmed bugs from hypotheses and optional suggestions.

Run checks that match the deliverable and clearly state what was not verified.

## Choose a reference

Only read a guide when it could change a decision or help avoid a non-obvious trap. Routine edits may need none. Match the underlying problem even when the prompt omits API names. Start with the closest match and stop once the decision is supported.

- [Code Style and Constraints](./references/code-style-and-constraints.md) Touching module boundaries, public names or API contracts? Check DTO, collection, date and money semantics, failure behavior, resource ownership or JDK compatibility.
- [JDBC and Database](./references/database.md) Mapping rows, joining or paging data, using pooled connections or retrying writes? Check SQL semantics, cursor lifetime, transaction boundaries and concurrent writes.
- [Concurrency](./references/concurrency.md) Working with thread pools, locks or shared state? Check resource limits, wait cycles and atomic updates; for futures, virtual threads or ThreadLocal, check cancellation, late writes and context restoration.
- [Testing](./references/testing.md) Writing or reviewing tests, reproducing regressions or diagnosing flaky runs? Check what assertions actually catch, what mocks hide and whether worker failures reach the test.
- [JVM and Performance](./references/jvm-and-performance.md) Investigating latency, large inputs, GC, heap or native memory growth, or class loader leaks? Locate the real bottleneck and verify benchmark gains under representative load.
