# Ammon Palmer's website

Ammon edits this site at `/admin/` on the live address. Nobody needs to touch these files for everyday updates.

## One-time setup (about 30 minutes, on a computer)

Ammon should do this, signed in to his own accounts. Never share a password or the client secret below.

### 1. Put the files on GitHub
1. Turn on two-factor authentication in GitHub under **Settings > Password and authentication**.
2. Create a new **public** repository named exactly `ammon-palmer-website`. Leave every "add a file" option off.
3. On the empty repository page, choose **uploading an existing file**.
4. Open the unzipped folder, select everything inside it, and drag it into the browser. Drag the contents, not the folder itself.
5. Choose **Commit changes**.

If the repository gets a different name or owner, change the `repo:` line in `static/admin/config.yml` to match.

### 2. Connect Netlify
1. Sign up at netlify.com with **GitHub**, on the Free plan.
2. Choose **Add new project > Import a Git repository**, then pick `ammon-palmer-website`.
3. Leave the build settings as they are. They come from `netlify.toml`.
4. Publish. To choose the free address, change the project name in the project's settings.

### 3. Turn on the dashboard sign-in
1. In GitHub, open https://github.com/settings/applications/new
2. Name it `Website dashboard`, use the site's address as the homepage, and set the callback URL to `https://api.netlify.com/auth/done`
3. Register it, then generate a client secret.
4. In Netlify, open **Project configuration > Security > OAuth**, choose **Install provider**, pick **GitHub**, and paste in the client ID and secret.
5. Go to `/admin/` on the site and choose **Sign In with GitHub**.

### 4. Turn on the contact form
1. In Netlify, open **Forms** and enable form detection.
2. Add an email notification for new submissions, sent to Ammon.
3. Publish the site once more from **Deploys**, then send a test message.

### 5. Invite a helper (optional)
In the GitHub repository, open **Settings > Collaborators** and add their username. Removing them there ends their access.

## Good to know
- Drafts and previews are free on Netlify. Each publish uses 15 of the 300 free monthly credits, so group edits together.
- If credits run out, the site goes offline until the next monthly cycle.
- This repository is public. Don't put anything private in a draft, photo or PDF.
- YouTube and Vimeo hold the videos. This site only links to them.

## Backup and moving
- **Back up:** on the repository page, choose **Code > Download ZIP**. It contains everything.
- **Undo a bad update:** in Netlify, open **Deploys**, pick an earlier one and publish it. Then correct the content in the dashboard, or the next publish will bring the mistake back.
- **Move hosts:** run `node build.mjs` and upload the `dist` folder to any web host. The contact form and dashboard sign-in are the two parts that rely on Netlify.

## What's in here
- `content/` text and lists, edited by the dashboard
- `static/media/` photos and the resume PDF
- `static/admin/` the dashboard and its form settings
- `src/template.html` the design
- `build.mjs` combines the content and the design. It needs no added packages.

Social media icons other than Instagram: Font Awesome Free, CC BY 4.0. Dashboard: Sveltia CMS, MIT license.
