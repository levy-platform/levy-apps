# Downloads site

`apps.levy-platform.com`: one page for each app, with its versions and the
Android file. No build step: what is in this folder is what is served.

- A new app is one entry in `js/apps.js`, with an icon in `img/` and films in `films/<app>/`. Its
  Supabase project needs the table `app_releases` and the bucket `app-releases`.
- The design, the header and the footer are those of `levy-platform.com`
  (`~/Projects/levy-platform-site`). When they change there, change them here.
- After changing a file in `css/` or `js/`, raise its `?v=` in `index.html`, so
  that nobody gets a new page with an old file.
- Pushing to `main` publishes the site.
- A new version is not published here. The app's own tool writes it to its
  server (`tool/publish_release.sh` in the courier repo), and the page reads it.
- The repository is public. No customer data, no secret key. The keys in
  `js/apps.js` are the public ones.
- To look at it here: `python3 -m http.server 4179`.
- Every new version gets a film of what is new in it: `films/<app>/<version>.mp4` with a still in `.jpg`, and a line in `news` in `js/apps.js`. The films are made with `tool/film.sh` in the app's repository, on invented data only. Look at every frame before publishing: this repository is public.
