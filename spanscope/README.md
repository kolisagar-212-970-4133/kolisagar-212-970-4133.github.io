# SpanScope

[Explore a checkout trace](https://kolisagar-212-970-4133.github.io/spanscope/)

Import one Zipkin v2 JSON array up to 10 MB and 5,000 spans. Each span needs a unique string id, a common traceId, timestamp and duration in integer microseconds. Include parents. Shared IDs and partial trees are unsupported.

```json
[{"traceId":"abc","id":"1","name":"request","timestamp":1000,"duration":9000},
 {"traceId":"abc","id":"2","parentId":"1","name":"db","timestamp":2000,"duration":4000}]
```

Sort by self time. The request has 5 ms outside its database call. Direct children are clipped to their parent and merged before subtraction. Parallel work can overlap across rows. Self time alone cannot establish a critical path. Filtering only changes the display. Exports include all span names and IDs, so review before sharing.

[Local setup and tests](../README.md)
