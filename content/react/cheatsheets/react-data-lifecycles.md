# Loading, Failures and Stale Requests

Treat loading, empty, success and failure as separate states. Inject loaders for deterministic testing. Effect cleanup prevents stale writes and aborts operations that support cancellation.

Practice the examples in the Preview, test a failure, and describe the state owner and cleanup responsibilities. See [React documentation](https://react.dev/learn) for the full API contracts.
