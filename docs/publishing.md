# Shattercrown: GitHub Pages and Porkbun

Keep Keyhen/shattercrown as a [project site](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Only an account site needs the name Keyhen.github.io. The repository root contains index.html and .nojekyll. Keep paths relative so the game works under /shattercrown/ as well as at a domain root.

## Publish after approval

1. From the Mac repository, run git status -sb and review git log --oneline origin/main..main. Check the game with node tests/run.cjs, node tests/interface.cjs, node tests/language.cjs and node tests/artwork.cjs. Root publishing serves the checked-in files, including tests and reference artwork.
2. When approved, run git push origin main. In Keyhen/shattercrown, open Settings → Pages → Build and deployment. Select Deploy from a branch, main, /(root), then Save. See [GitHub's branch publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
3. Check the Pages run under Actions. Use Visit site in Pages settings. Expect https://keyhen.github.io/shattercrown/ before attaching a custom domain. Test a battle, the language selector and tests.html. Further pushes to main will publish automatically.

## Connect a custom domain

Use the following only for a domain dedicated to this game. If the root already hosts another site, follow the subdomain option instead. Replace example.com with the actual domain.

1. Verify domain ownership in your GitHub account under Settings → Pages using the TXT challenge GitHub supplies. Then in the repository's Settings → Pages → Custom domain, enter example.com and save **before** redirecting web traffic. Branch publishing creates a CNAME commit. Run git pull --ff-only origin main on the Mac to retain it. See [GitHub's domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
2. If Porkbun hosts DNS, go to Domain Management → Details → DNS Records → Edit. Otherwise edit at the active DNS provider. Record the existing settings first. Replace only conflicting web records, not email records or verification TXT entries. Avoid wildcard records.
3. For a dedicated domain, use these manual records. The [Porkbun GitHub preset](https://kb.porkbun.com/article/64-how-to-connect-your-domain-to-github-pages) is an alternative, not an additional step. Porkbun uses a [blank Host for the root](https://kb.porkbun.com/article/54-pointing-your-domain-to-hosting-with-a-records).

| Type | Host | Answer |
| --- | --- | --- |
| A | blank | 185.199.108.153 |
| A | blank | 185.199.109.153 |
| A | blank | 185.199.110.153 |
| A | blank | 185.199.111.153 |
| CNAME | www | keyhen.github.io |

For a subdomain only, set the GitHub custom domain to play.example.com instead. Use just one CNAME at play pointing to keyhen.github.io. Do not change the root or www. Never include https:// or /shattercrown/ in a DNS answer.

4. Check DNS in GitHub Pages and select Enforce HTTPS when available. Allow up to 24 hours for DNS and certificate setup. Test the intended addresses in a private window. Saved games use local browser storage, so a different domain will not automatically carry over a run.
