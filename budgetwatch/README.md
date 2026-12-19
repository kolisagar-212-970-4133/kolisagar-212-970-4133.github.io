# BudgetWatch

[Run in your browser](https://kolisagar-212-970-4133.github.io/budgetwatch/)

Check an availability objective against request counts. Each CSV row is one interval. The budget covers all supplied rows.

Use a requests,errors header and up to 50,000 rows of nonnegative integers. Counts must represent disjoint intervals. The allowance is the floor of total requests times the allowed error fraction. A negative remainder is a breach. Exit code 1 flags a breach in CI. This tool measures the supplied window only.

Run from the repository root with Node 20 or later.

```sh
printf "requests,errors\n1000,1\n" | node budgetwatch/cli.js 99.9
```

The CLI reads stdin and writes JSON. Exit code 2 means invalid input. Browser imports are limited to 2 MB. Data stays local. Run `node --test` for regression checks.
