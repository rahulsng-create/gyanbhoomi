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

## Admin review console

Private administrator route: `/world-knowledge/admin-updates/`

The console uses the existing GyanBhoomi Supabase sign-in and restricts access to the configured administrator email. It displays the latest candidate feed after the weekly review-queue pull request has been merged.

Administrators can filter by country/status, open source reports, add a primary verification URL, record evidence notes, write an encyclopedia revision, approve/reject/reset candidates, and export/import review packets.

**Persistence note:** review decisions are currently stored in the administrator's browser local storage and should be exported as a JSON packet for backup or transfer. The console does not write directly to the production encyclopedia. Approved drafts still require a GitHub editorial pull request and merge before publication.
## Approved drafts → GitHub editorial pull request

The workflow `.github/workflows/approved-country-drafts.yml` checks hourly and on manual dispatch. It reads **only approved** rows from the Supabase RPC `get_approved_country_intelligence_drafts()`, exports each approved item into `world-knowledge/updates/approved-drafts/`, and opens or updates a single draft editorial PR using the workflow's short-lived `GITHUB_TOKEN`.

### One-time repository setup
Add a repository Actions secret named `SUPABASE_PUBLISHABLE_KEY` containing the existing Supabase publishable key used by the GyanBhoomi site. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret**. Do not put a service-role key or GitHub personal access token in the website or repository files.

Also ensure **Settings → Actions → General → Workflow permissions** allows GitHub Actions to read and write repository contents and pull requests. The workflow declares the required permissions in YAML.

The export RPC intentionally exposes only admin-approved drafts that include a verification URL, evidence notes and proposed text. It does not expose pending/rejected records. It does not update live country article pages; the PR is a final editorial handoff.
