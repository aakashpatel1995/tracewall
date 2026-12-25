# Automatic filter-list releases

Ad and tracker addresses change every day, but a Chrome extension may not download new
blocking rules by itself (Chrome treats that as remote code). The only way to update the
lists is a new version in the Chrome Web Store. Every Monday,
`.github/workflows/filter-release.yml` rebuilds `rules/` from the latest EasyList,
EasyPrivacy and EasyList Cookie List and, when they changed:

- **releases them** as a patch version (for example 1.2.0 → 1.2.1): it uploads the zip to
  the Chrome Web Store, submits it for review, tags it, attaches it to a GitHub release and
  opens a pull request with the version bump. **Merge that pull request** so main matches
  the store.
- **or opens a pull request** with only the new rules, when a release would not be safe:
  - the store secrets below are not set,
  - main has changes that are not released yet (a new feature waiting for its own release),
  - another version is still in review or approved and waiting to be published,
  - the previous filter release's pull request is not merged yet.

You can also start it from **Actions → Filter list release → Run workflow**.

GitHub holds the tests on pull requests the robot opens. On each one, click **Approve
workflows to run**, wait for the green check, then merge.

Google reviews every upload. List-only updates are usually approved within a day.

## One-time setup (about 20 minutes)

The workflow needs permission to upload to your store account. Your Google password never
goes into GitHub, only a key you can revoke at any time.

1. Turn on **2-Step Verification** for the Google account that owns Tracewall in the store.
2. In the [Google Cloud console](https://console.cloud.google.com/), create a project
   (for example "Tracewall releases"). Search for **Chrome Web Store API** and click **Enable**.
3. **APIs & Services → OAuth consent screen**: choose **External**, enter an app name and
   your email, skip scopes, and add your own email under **Test users**. Then click
   **Publish app** (otherwise the key expires after 7 days).
4. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized redirect URI: `https://developers.google.com/oauthplayground`

   Copy the **client ID** and **client secret**.
5. Open the [OAuth Playground](https://developers.google.com/oauthplayground):
   - Click the gear icon, tick **Use your own OAuth credentials**, paste the client ID and secret.
   - In the box on the left, type `https://www.googleapis.com/auth/chromewebstore` and click
     **Authorize APIs**. Sign in with the account that owns Tracewall and allow access.
   - Click **Exchange authorization code for tokens** and copy the **refresh token**.
6. Find your **publisher ID** in the [Developer Dashboard](https://chrome.google.com/webstore/devconsole)
   under **Publisher → Settings**.
7. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**, add:

   | Secret | Value |
   |---|---|
   | `CWS_CLIENT_ID` | the client ID |
   | `CWS_CLIENT_SECRET` | the client secret |
   | `CWS_REFRESH_TOKEN` | the refresh token |
   | `CWS_PUBLISHER_ID` | the publisher ID |

8. Optional: to approve each release yourself, add a repository **variable** (same page,
   **Variables** tab) `CWS_PUBLISH_TYPE` = `STAGED_PUBLISH`. Approved versions then wait in
   the dashboard until you click **Publish**. Without it they go live as soon as Google
   approves them.

To check the setup without releasing anything, run locally with the same values in your
environment: `node scripts/cws.mjs status`.

To stop automatic releases, delete `CWS_REFRESH_TOKEN`; the workflow goes back to opening
pull requests. To revoke access entirely, delete the OAuth client in the Cloud console.
