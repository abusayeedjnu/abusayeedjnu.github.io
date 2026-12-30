# Abu Sayeed portfolio

Personal portfolio and network tools, hosted on GitHub Pages at https://abusayeedjnu.github.io

- `index.html`: main portfolio page
- `tools/index.html`: subnet, VLSM, fiber power budget and bandwidth calculators, and a terminal
- `style.css`, `script.js`, `menu.js`, `tools.js`, `live.js`: shared styling and scripts
- `robots.txt`, `sitemap.xml`: search engine files

## Portfolio admin panel

Open `https://abusayeedjnu.github.io/admin/` after publishing the repository.

1. Create a Supabase project.
2. Open the Supabase SQL Editor and run `admin/setup.sql`.
3. In Supabase Authentication, enable email/password sign-in and create an admin user.
4. Open the admin panel, sign in, then enter the project URL and public anonymous key in **Settings**.
5. Sign in with the admin email and password.

The panel can edit profile details, experience, skills, education, activities and contact information, upload media, publish changes, view page-view events and export content JSON.

Until Supabase is configured, content can be edited and saved only in the current browser.
