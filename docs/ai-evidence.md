# AI usage evidence
Codex sent the following two questions to the same AI participant. The excerpts below are from its actual replies. The constraints and tests were implemented and executed separately.

## Prompt 1
Our university stores students(student_id, name, campus). Seven students attend Vancouver and seven attend Toronto. The registrar can also admit students before assigning a campus (SQL NULL). Using Node.js and separate local SQLite files, recommend a horizontal fragmentation strategy, reconstruction query, and correctness checks. Explain the assumptions.

**Output excerpts**
> Use `campus` as the horizontal fragmentation key. Keep every column of each student row and route it to exactly one SQLite file.

> For each campus fragment, declare `campus` as `NOT NULL` and add a `CHECK` for its campus name. For the pending fragment, use `CHECK (campus IS NULL)`.

```sql
SELECT student_id, name, campus FROM van.students
UNION ALL
SELECT student_id, name, campus FROM tor.students
UNION ALL
SELECT student_id, name, campus FROM pending.students;
```

> Compare the source and reconstructed full rows with `EXCEPT` in both directions. Both differences should be empty. Separately group reconstructed rows by `student_id` and look for `COUNT(*) > 1`, because `EXCEPT` removes duplicates.

**Evaluation.** Applied all three predicates and checked the named IDs at each site. The AI anticipated the pending case on its first attempt. The normal and edge results matched its predictions.

## Prompt 2
The baseline, pending admission, assignment to Toronto and repeated refresh passed (7/7/0, 7/7/1, 7/8/0, 7/8/0). Critique your original strategy. Give a concrete defect that could preserve all counts and full-row reconstruction, a test that detects it, and one operational limitation.

**Output**
> A routing bug could swap a Vancouver student’s row with a Toronto student’s row. Both campus counts would stay the same, and the registrar would still reconstruct every row exactly once. The placement check I originally recommended is essential here. Attempt the swap in a test transaction and verify that each fragment’s campus constraint rejects the wrong row. After a normal refresh, also compare each campus’s student IDs against the expected IDs from the source. One operational limitation is freshness: after a campus transfer, the old campus can still list the student until the next refresh commits.

**Evaluation.** Attempted to put 108 in Vancouver and 101 in Toronto. Each insert raised a CHECK violation. Exact-ID assertions separately verify the real routing after every refresh. The proposed swap is a counterexample to relying on totals, not an observed failure of the strategy.
