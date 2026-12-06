## Remotes, Push, Pull and Clone
- `git remote add origin <url>` connects a local repo to a remote; `git remote -v` inspects configured URLs.
- `git push -u origin <branch>` uploads commits to the remote; `git push origin --tags` pushes local tags.
- `git fetch origin` downloads remote commits without modifying your working branch; `git pull origin <branch>` fetches and merges.
- `git clone <url> [dir]` copies a remote repository, configures `origin`, and checks out the default branch.
