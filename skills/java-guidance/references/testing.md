# Testing

## Defect Detection

- Work backward from a plausible boundary bug, such as changing `>=` to `>`. Which inputs and assertions catch it? Derive expected results from the business contract or an independent example.
- For a regression, reproduce the failure on the original code when feasible. Check that it fails for the intended reason and passes after the fix.

## Observable Behavior

- Check whether tests are coupled to implementation details. A behavior-preserving refactor should not break them. Assert outcomes and external side effects. Check calls and ordering only when those interactions matter to callers.
- On failure, isolate the operation expected to throw. Check what changed, what stayed intact and whether cleanup occurred.

## Test Boundaries

- Identify where the defect could occur before choosing what to mock. If it lies at a SQL, serialization or transaction configuration boundary, verify it with a focused integration test.
- Check that test doubles preserve the dependency behavior the scenario relies on, especially missing data, state transitions and errors.

## Isolation and Concurrency

- Could another test, a system-clock change or a random seed alter the result? Control relevant inputs and restore shared state even if an assertion fails.
- Wait for a specific event with a deadline. Make worker failures fail the test. For interrupts, check propagation or flag restoration on the affected thread according to the contract.

## Regression Protection

- Before changing an existing assertion that fails, confirm a requirement change or independent evidence supports the new expectation. A changed implementation alone is not sufficient.
- Use the project's existing test setup and confirm the target cases actually ran. Distinguish passing tests from skipped, filtered or undiscovered tests.
