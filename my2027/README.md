# My 2027: install guide

This folder is the full app. It runs in its own window on your phone and laptop, works offline, and keeps your data on each device. You can also sync it through a private Gist on your own GitHub account.

## 1. Put it online (free, about 5 minutes)
1. Sign in to github.com with your personal account. Don't use an office account.
2. Create a new repository called `my2027`. Choose Public; free GitHub Pages needs it. Only the app's code goes in the repo. Your data stays on your devices and in your Gist.
3. Click "uploading an existing file". Drag in everything inside this folder, including the `icons` folder, then click Commit.
4. Go to Settings → Pages. Under Source, choose "Deploy from a branch", then pick `main` and `/ (root)`, and click Save.
5. After a minute your app is live at `https://YOUR-USERNAME.github.io/my2027/`.

## 2. Install it
- **Android (Chrome):** open the link, then go to ⋮ menu → "Install app" (or "Add to Home screen").
- **iPhone (Safari):** open the link, then tap Share → "Add to Home Screen".
- **Laptop (Chrome or Edge):** open the link, then click the install icon at the right of the address bar (or ⋮ → "Install My 2027"). It opens in its own window with no browser bar.

## 3. Sync phone and laptop (optional, recommended)
1. On GitHub, go to Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
2. Name it "My 2027 sync". Under Account permissions, set **Gists** to **Read and write**. Leave everything else as it is, then click Generate and copy the token.
3. In the app, tap ⚙ → paste the token under "Sync between your phone and laptop" → Connect.
4. Do the same on your other device with the same token. Both devices now share one private Gist called "My 2027 planner data (private)".

Notes:
- A private ("secret") Gist doesn't appear on your profile and can't be found by searching. Anyone with its exact link could still open it, so don't share that link.
- The token is saved only inside the app on your own devices. If you lose a device, delete the token on GitHub.
- ⚙ → "Download back-up file" saves a copy any time.

## Moving data from the Claude version
In the Claude version, tap ⚙ → "Copy back-up". In the installed app, tap ⚙ → paste it under "Restore from a back-up" → Restore.

## Updating the app later
Upload the new files to the same repo, replacing the old ones. The app updates itself the next time it opens online.
