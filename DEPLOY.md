# Putting the site live at https://bhavnamani.github.io

Bhavya does these steps while signed in to their own GitHub account (**bhavnamani**). It takes about 5 minutes.

## 1. Create the repository

1. Go to <https://github.com/new>.
2. Set **Repository name** to exactly `bhavnamani.github.io`.
3. Choose **Public**.
4. Leave "Add a README", ".gitignore" and "license" unticked.
5. Click **Create repository**.

## 2. Let GitHub Actions publish it

In the new repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.

## 3. Upload the code

Use option A or option B.

**A. From this Mac** (in Terminal):

```bash
cd ~/bhavya-portfolio
git remote add origin https://github.com/bhavnamani/bhavnamani.github.io.git
git push -u origin main
```

Git will ask you to sign in. Sign in as **bhavnamani**, not as anyone else. If git asks for a password, paste a personal access token (classic) with the `repo` and `workflow` scopes. You can create one at <https://github.com/settings/tokens>. If the push fails with "Permission denied to <someone else>", this Mac is still signed in to another GitHub account; use option B instead.

**B. From Bhavya's own computer:** copy over the file `bhavya-portfolio.bundle`, then run:

```bash
git clone bhavya-portfolio.bundle bhavnamani.github.io
cd bhavnamani.github.io
git remote set-url origin https://github.com/bhavnamani/bhavnamani.github.io.git
git push -u origin main
```

## 4. Deploy

1. In the repository, open **Actions**.
2. If GitHub asks, enable workflows.
3. Choose **Deploy to GitHub Pages** and click **Run workflow** (branch `main`).
4. Wait for the green tick (about 1–2 minutes).

The site is then live at **https://bhavnamani.github.io**.

## Updating it later

1. Edit `src/data/portfolio.ts`.
2. Run `git commit -am "Update" && git push`.
3. Run the workflow again.

To deploy automatically on every push, add a `push` trigger to `.github/workflows/deploy.yml` (the file shows how).

## Note

The résumé PDF offered for download includes Bhavya's phone number. Bhavya has agreed to this.
