# RetryLab

[Replay a failure](https://kolisagar-212-970-4133.github.io/retrylab/)

Start at 70 requests/s and 100 slots/s. During the six-second outage, 420 requests fail without retries. Compare lost requests against total traffic, then reduce capacity below arrivals and see what happens when spare capacity disappears.

Each second serves scheduled retries first, then new arrivals. Excess requests fail immediately. Fixed retries wait one second. Jitter draws an integer from 1 through 2^n seconds on retry n, starting at n = 1. The seeded generator makes reruns reproducible. Requests stop arriving after 60 seconds and the simulator drains all scheduled work.

Export includes per-second attempts, accepted counts and capacity. P95 uses nearest rank for successes. The model omits network latency, queues and server-side duplicate effects. Use it to explore policies, not predict production throughput.

[Local setup and tests](../README.md)
