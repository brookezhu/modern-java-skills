# Code Style and Constraints

## Structure and Naming

- Before extracting a shared type, name its consumers and the responsibility they share. Check whether moving it would reverse a dependency or expose an internal detail.
- When renaming a type, field or accessor, look beyond Java references. Check property discovery, serialized names, reflection and configuration bindings.

## Javadoc and Comments

- Read the signature as a caller without source access. Could you choose valid inputs, interpret an absent result and handle failure? Document the missing answers.
- Compare inherited Javadoc and existing comments with the intended contract. Keep implementation rationale near the code. Promise details such as iteration order only when callers can rely on them.

## Object and API Design

- Try a plausible misuse that still compiles. Could a caller swap arguments, construct an invalid state or miss a required call?
- Trace mutable references through constructors, accessors and nested elements. If the API promises a snapshot, try changing the original data after construction.
- Decide what makes two values equivalent. Check hashing, sorting and deduplication against that definition. Can a key change in a way that affects equality while stored in a map?
- When evolving an API, check existing callers, implementors and subclasses. Even with an unchanged signature, a different default or failure condition can break their assumptions.

## Language and Data Semantics

- Before replacing an API or simplifying an expression, compare mutability, shared references, ordering, null handling and evaluation timing. Could a fallback now run on success?
- Follow a value across conversion and storage boundaries. Check where rounding, units, range, time zone, encoding or persisted identifiers could change its meaning.
- For strict ISO calendar dates (`ResolverStyle.STRICT`), prefer `ISO_LOCAL_DATE` or `uuuu-MM-dd`. In DateTimeFormatter, `yyyy` is year-of-era and may fail to resolve without an era. `YYYY` is the week-based year and can differ from the calendar year near New Year.
- When looking up or combining data, distinguish missing, empty, default and conflicting values. Before resolving duplicate keys, check which records the proposed rule would discard.

## Exceptions and Resources

- Assume failure immediately after each visible change. What remains committed or observable? What would a retry repeat?
- When translating an exception, preserve the cause and the distinctions callers need for recovery. Include enough context to locate the failed operation.
- Identify owned and borrowed resources. If acquisition fails halfway, who releases earlier resources? If cleanup also fails, can the original failure still be diagnosed?

## JDK Compatibility

- Check new syntax, APIs and Javadoc against the tools that compile, test, run and document the project. Verify the oldest supported target even when the local build succeeds.
- Use preview features only when the project explicitly opts in for that JDK release. Check `--enable-preview` for compilation, tests and runtime.
- During migrations, verify the exact API family, dependency and behavior before bulk replacements. For example, `javax.sql.DataSource` remains a Java SE type during a Jakarta EE migration.
