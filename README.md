# AI-assisted horizontal fragmentation
CSCI 7785 · Option 2 · [GitHub repository](https://github.com/Tech1799/DDS-project)

Use Node.js 24 from the repository root. Node supplies SQLite. Run in this order:

```sh
node seed.mjs
node fragment.mjs
node test.mjs
```

The first command creates campus.sqlite with 14 fictional students. The second writes derived snapshots to vancouver.sqlite, toronto.sqlite and pending.sqlite beside the source and prints the registrar's reconstructed list. Edit students only in the source database. Refresh again after a change. A refresh replaces the contents of the three derived students tables. Use a dedicated project directory.

For a sample input, the test admits student 115, Robin Park, with a NULL campus, then assigns Robin to Toronto. Tests build their own temporary database files, verify each student's placement, compare complete rows in both directions and check for duplicate IDs. They leave the demo data intact.

## Deliverables
- [Research report](docs/report.pdf)
- [Word reflection](docs/reflection.docx)
- [Prompts, answers and evaluation](docs/ai-evidence.md)
- [Observed test output](docs/results.txt)

## Presentation walkthrough
Explain why a campus office needs whole student rows. Show a local roster and the reconstructed roster. Predict where Robin belongs before running the tests. Explain why a successful count alone cannot establish correct routing. Finish with the delay between a source update and the next snapshot refresh.
