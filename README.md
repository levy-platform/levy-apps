# Downloads site

`apps.levy-platform.com`: one page for each app, with its versions and the
Android file. No build step: what is in this folder is what is served.

- A new app is one entry in `js/apps.js`, with an icon and a film in `img/`. Its
  Supabase project needs the table `app_releases` and the bucket `app-releases`.
- A new version is not published here. The app's own tool writes it to its
  server (`tool/publish_release.sh` in the courier repo), and the page reads it.
- The repository is public. No customer data, no secret key. The keys in
  `js/apps.js` are the public ones.
- To look at it here: `python3 -m http.server 4179`.
