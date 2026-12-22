# WAROX guide data backup — 2026-12-22

Before clearing the guide text for the original 204 games, the complete source was preserved in Git commit `f3ae213f7d42054cae9606eac23cc1c800243e09` at `data/games.json` (Git blob `a920e7266813e70368f0f2055ea08273fc156f45`).

Restore only the source file from that pinned revision when needed:

```sh
git show f3ae213f7d42054cae9606eac23cc1c800243e09:data/games.json > games-before-content-clear-2026-12-22.json
```

Firestore records in the live Firebase project are separate from this Git backup. Legacy guide fields in those records are masked by the catalog until a staff member saves replacement guide text.
