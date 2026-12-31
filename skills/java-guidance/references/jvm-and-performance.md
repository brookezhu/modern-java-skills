# JVM and Performance

## Locate the Bottleneck

- Define the target metric and a representative workload. Compare healthy and slow runs at similar load. Without measurements, label suspected bottlenecks as hypotheses.
- Account for elapsed time on the critical path. Separate CPU work from queueing, lock contention, I/O and GC pauses. A CPU profile alone can miss where requests wait.

## Work and Peak Memory

- If the input doubles, which scans, lookups, copies or remote calls multiply? Estimate total work before tuning individual operations.
- Follow one batch from source to sink. Where can buffering, sorting or collecting rebuild the full input? Include concurrent batches and queued results in peak memory estimates.

## Allocation and Retention

- Compare allocation rate with the live set after comparable GC cycles under stable load. If retained data keeps growing, trace a path to a GC root before diagnosing a leak.
- For caches, queues and listeners, identify what removes entries and when. Could growth in distinct keys or payload size defeat the intended memory bound?
- After plugin reloads, check whether live threads, context class loaders, callbacks or registries still reference the old loader. Restore temporary context changes even on failure.

## JVM Memory and GC

- If process memory grows while heap usage stays stable, check direct buffers, native allocations, thread stacks and metaspace against the container budget. Native Memory Tracking covers only part of process memory.
- Correlate GC events with the slowdown before changing heap size or collector settings. Check the deployed JDK, collector and memory headroom. What happens to throughput if pauses shrink?

## Verify the Gain

- For microbenchmarks, separate warm-up from steady-state measurement, use representative inputs and consume results so the JIT cannot simply discard the work.
- Repeat comparable runs with the same resource limits. Check correctness and trade-offs in tail latency, throughput and memory.
- Confirm a local speedup improves the original workload. Report what was measured and which gains remain unverified.
