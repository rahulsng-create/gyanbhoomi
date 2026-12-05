# Hidden Country Intelligence Engine

This internal workflow discovers potentially important developments for every country currently listed in `world-knowledge/directory-status.json` under `published`.

## Schedule
- Runs every Monday at 02:23 UTC (07:53 India Standard Time).
- Can also be started manually from GitHub Actions using **Country Intelligence — Weekly Admin Review**.

## Coverage scanned
Government and elections; laws, courts and constitutional changes; macroeconomics, inflation, trade and currency; diplomacy, treaties, borders, conflict and security; climate, environment, disasters and energy; healthcare, education, science, technology, infrastructure and culture.

## Editorial approval gate
1. The monitor searches recent news coverage through the GDELT DOC API.
2. It creates an **unverified candidate** queue with article links, dates and source domains.
3. GitHub Actions opens or updates a pull request on `automation/country-intelligence-review`.
4. An administrator verifies claims against primary/official sources, checks context and drafts neutral encyclopedia edits.
5. Only an explicitly approved and merged change reaches the live Pages site.

**The monitor never edits country encyclopedia pages automatically.** The queue is a discovery aid, not an authoritative record. GDELT has incomplete coverage, may return duplicates or irrelevant articles, and can be rate-limited. Absence of a result does not mean nothing happened.

## Scope
Only country pages already published in `directory-status.json` are monitored. As more country encyclopedias are published, they are picked up automatically on the next run.

## Review queue files
- `candidates.json`: structured candidates and collection errors.
- `review-queue.md`: human-readable admin review checklist.

GDELT source attribution: https://www.gdeltproject.org/
