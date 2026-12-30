# Custom domain preparation

**Candidate only — maxxinzhimao.com.** Availability, pricing and ownership are unconfirmed. Nothing is registered or pointed at GitHub. No CNAME file is active.

## After purchase approval

1. Confirm the spelling and current availability with an accredited registrar. Compare first-year and renewal prices, privacy protection, account security and transfer terms. Register only after explicit approval. Keep registrar recovery details private. Enable two-factor authentication and renewal reminders.
2. Verify ownership before pointing traffic. In GitHub account Settings → Pages → Add a domain, enter the approved apex. Use the exact TXT host and value GitHub provides, typically _github-pages-challenge-OWNER. Some DNS providers append the zone automatically. Check the full name, wait for propagation, click Verify and retain the TXT record. This is separate from Google verification.
3. After the GitHub Pages deployment is approved and functional, open the personal repository's Settings → Pages → Custom domain. Enter only the approved apex hostname and save it before creating traffic records. Do not use an account-wide website repository or change the NCEA project. With this custom Actions workflow GitHub ignores repository CNAME files. A DNS CNAME is a different setting.

## Only after DNS approval

For the proposed apex as canonical, substitute your actual GitHub username for OWNER. Confirm the IP addresses against GitHub's current documentation before changing live DNS.

| Type | Host | Target |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | OWNER.github.io |

Use a hostname alone for www, with no protocol, repository path or trailing URL slash. The apex uses the four A records above. Where supported, an apex ALIAS or ANAME to OWNER.github.io is an alternative. Avoid wildcards. Review conflicting A, AAAA and CNAME records with the DNS provider before changing them. Preserve mail MX and unrelated TXT records. If IPv6 is desired use GitHub's full current AAAA set alongside IPv4.

## HTTPS and redirects

1. Wait for GitHub's DNS check and certificate issuance. In repository Settings → Pages, enable Enforce HTTPS when available. Check certificate coverage for the apex and www.
2. With both DNS names set correctly, GitHub redirects www to the configured apex. Choosing www instead reverses the redirect. Check HTTP and HTTPS for both names and reload /zh/about/ and /en/projects/ncea-study-hub/ directly. Confirm redirect paths and avoid extra registrar forwarding.
3. Run the manual workflow again once the approved hostname is displayed in Pages. Confirm canonical, alternate, Open Graph, structured data and sitemap URLs now use the final HTTPS origin without the repository path. Keep indexing disabled until separately approved.
4. Do not assume bookmarks on another hosting provider redirect. Legacy fragment compatibility operates only when a visitor reaches the new site's root with the old fragment. Before retiring Pages, remove stale traffic DNS records to prevent dangling mappings.

[GitHub domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) · [DNS and custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [Redirect behaviour](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages) · [HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)
