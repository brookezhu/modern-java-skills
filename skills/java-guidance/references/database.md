# JDBC and Database

## Parameters and Mapping

- Bind data values. Map dynamic table names, column names and sort directions to SQL fragments from an explicit allowlist. For empty filters, decide whether to match nothing, omit the filter or reject the request before executing a write.
- When reusing a PreparedStatement, bind every parameter for each row, including explicit nulls. Could an optional field inherit the previous row's value?
- Give overlapping column names distinct labels. Preserve SQL NULL separately from zero or false. With primitive getters, check `wasNull()` before reading another column.

## Query Semantics

- Define what one result row represents. Test joins with zero, one and multiple matches. Can a filter drop unmatched rows or a join multiply totals?
- Check nullable predicates, especially `NOT IN` with a NULL in the candidate set. Distinguish counting rows from counting non-null values.
- Use a deterministic order with a unique tie-breaker for pagination. If rows change between pages, decide whether duplicates or omissions are acceptable.

## Connections and Large Reads

- Trace the lifetime of each cursor. Re-executing its Statement closes the current ResultSet. Who closes owned resources on early exit or failed mapping?
- Count round trips and simultaneous connections per request. Can every worker hold one connection while waiting for another? Avoid holding connections across unrelated remote calls.
- Follow large reads through driver buffers, mapping and downstream queues. Verify bounded memory under load. Forward-only traversal and a fetch-size hint alone do not guarantee bounded memory.

## Transactions and Batches

- Identify who owns the transaction and which writes must commit together. Check that helper calls participate, especially when acquiring another connection.
- For local transactions, explicitly commit or roll back before restoring connection settings. Switching auto-commit back on can commit pending writes. Leave managed transactions to their owner.
- Separate batch size from commit boundaries. On partial failure, inspect update counts for execution evidence and verify transaction outcome separately before replaying work.

## Concurrent Writes and Recovery

- Interleave two requests that both pass the same check. Which constraint, conditional update or isolation guarantee prevents duplicates or lost updates? Check the affected row count when it signals a conflict.
- If the commit response is lost, the outcome may be unknown. Reconcile by operation identity or make retries idempotent before repeating writes.
- Trace both crash windows around an external effect. Can it escape a rollback or be lost after commit? If delivery must survive crashes, persist delivery intent with the write and handle duplicates.
