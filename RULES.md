## Branch and push
- Always push feature/fix changes to the `dev` branch first.
- Check GitHub CI/CD (`npm run build` in `.github/workflows/ci.yml`) on `dev` before any production promotion.
- Only push to the production branch (`ascii`) when explicitly authorized AND CI passes on `dev` for the exact commit.
- Never push directly to `ascii`/`main` without a green `dev` CI run.
- Never push to portfolio production (`ascii`) until explicitly authorized by the user.
- DNS code lives in separate repos: `https://github.com/bitzzdev/dns` (GitHub) and `git@gitlab.com:bitzzdev/dns.git` (GitLab) — NOT in bitzzzdev/bitzzdev.
- DNS branches (`dns`, `dns-preview`) are pushed to the DNS repos, not to bitzzzdev/bitzzdev.
- DNS deployment (`devdns.vercel.app`) is the staging target for the `dns` branch; portfolio production (`bitz.is-a.dev`) is separate.

- CI sync: `.github/workflows/ci.yml` job `sync-gitlab-dev` pushes the `dev` branch to GitLab (`bitzzdev/bitzzdev`) after the GitHub `build` job passes on a `dev` push, using the `GITLAB_TOKEN` repository secret. Add `GITLAB_TOKEN` in GitHub repo Settings > Secrets and variables > Actions before this job can push.
- Always push GitHub changes authenticated as `bitzzzdev` with identity `bitzzzdev <bitzzzdev@gmail.com>`; Vercel checks this exact user and blocks deployments otherwise.
