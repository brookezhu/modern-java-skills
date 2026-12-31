# Concurrency

## Executors and Saturation

- Trace a burst through workers, queue and rejection policy. With an unbounded queue, a ThreadPoolExecutor can accumulate work without growing beyond its core size. What happens to callers and pending results under overload?
- Assume all workers are occupied. Can a task still finish if it waits for a child queued in the same pool?
- Identify the thread or executor running each blocking stage, including callbacks and rejected work. Could it stall a shared pool, event loop or submitting thread?

## Locks and Progress

- Trace acquisition order across competing paths, including error handling. Can two operations hold resources while waiting on each other? Release explicitly acquired locks on every exit.
- Inspect callbacks, I/O and waits inside critical sections for reentry or hidden dependencies. If moving work outside a lock, capture a consistent snapshot and recheck assumptions before committing.
- After a condition wakeup, recheck the predicate in a loop under the associated lock. For timed waits, carry the remaining budget across wakeups.

## Shared State

- Identify every reader and writer, including holders of mutable values in concurrent collections. Can ownership stay with one thread or cross threads as an immutable snapshot?
- Trace two overlapping calls through check, decision and update. Protect the entire invariant across keys or fields. Visibility and individually atomic operations alone may leave a race.
- What makes initialization visible to the reader? Check for callbacks exposing a partially constructed object and for later mutations outside the publication mechanism.

## Resource Limits and Context

- Limit demand at the scarce resource, even with virtual threads. Check existing pool limits and bound pending work separately when producers can outpace consumers.
- On JDK 21–23, blocking inside `synchronized` can pin a virtual thread to its carrier. JDK 24 removes this cause of pinning. Check the runtime and distinguish pinning from lock contention before changing locks.
- Trace each acquired permit or connection through rejection, cancellation and failure. Release it exactly once when use ends, even if a task never starts.
- At thread handoffs, decide which context should travel. Restore the previous ThreadLocal state in nested scopes and clear task-owned values before worker reuse, including on failure.

## Task Lifecycle

- Follow submitted tasks to whoever observes failure. Check discarded futures and whether one exception stops subsequent scheduled runs.
- Distinguish caller timeout, result cancellation and actual termination. `CompletableFuture.cancel(true)` does not interrupt running work. Check operation deadlines, shared consumers and late writes before retrying.
- Propagate interruption when possible. If translating it, restore the flag and stop the interrupted operation. Identify who owns shutdown and what happens to queued and running tasks when the shutdown deadline expires.
