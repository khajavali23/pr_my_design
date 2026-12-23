# PR Ventures – static template

Pure HTML5 + CSS3 + JavaScript + Bootstrap 5 (+ Swiper 8.4.5 for sliders). No build step, no backend.

## Run locally
    cd template
    python3 -m http.server 8000      # or any static server (VS Code Live Server, npx serve, …)
    open http://127.0.0.1:8000/index.html
Opening `index.html` directly from disk also works; only the YouTube embeds need a network connection.

## Pages
    index.html                         Home (stays at the root)
    404.html                           Not-found page (root; uses <base href="/">)
    about.html                         About
    ventures.html                      Our Ventures (group overview)
    pr-conmix.html                     PR CONMIX
    farmland-villa-projects.html       Farmland & Villa Projects
    contact.html                       Contact
    gallery.html                       Gallery
    projects/dyuloka.html                     Dyuloka
    projects/ursava.html                      Ursava
    blog.html                                      Blog listing
    blog/blog-land-planning.html              Post
    blog/blog-plotted-communities.html            Post
    blog/blog-ready-mix-concrete.html             Post

## Structure
    Pages are standalone (header + footer markup inlined in each). Paths are relative:
    pages in blog/ and projects/ use ../. business.html, projects.html, project-details.html and
    project-navavana.html only redirect to the new pages.
    components/    Shared markup, kept as plain HTML for reference/copying:
      header.html            header, mega menu, dropdowns, mobile drawer
      footer.html            footer + scroll-to-top button
      page-title.html        inner-page title banner (for the inner pages)
    css/bootstrap.min.css    Bootstrap 5.3.3 (reboot/utilities)
    css/vendor/              Swiper CSS
    css/style.css            design tokens, components, sections
    css/responsive.css       reference breakpoints: 1366 / 1200 / 1024 / 880 / 767
    js/bootstrap.bundle.min.js
    js/vendor/               Swiper JS
    js/main.js               all interactions (animations, counters, menus, sliders, tabs, FAQ, popups…)
    assets/fonts/            Vend Sans, Zalando Sans, Roboto, atamisa-icon font
    assets/images/original/  reference images (temporary, for development/comparison)
    assets/images/custom/    put YOUR images here
    assets/icons/original/   reference SVG logos/icons
    assets/icons/custom/     put YOUR icons/logos here

## Shared header/footer
Each page is a standalone file, so the header/footer markup is copied into every page between
`<!-- ===== Shared header … -->` / `<!-- ===== end shared component ===== -->` markers.
When you change the header or footer, update `components/*.html` and paste the same block into each page.
The only per-page difference inside the header is the "current page" marking (as on the reference):
`current-menu-item` on the page's own link and `current-menu-ancestor` on its top-level parent
(e.g. About Us: Pages ▸ About Us), in both the desktop menu and the mobile drawer.

## Per-page options
- Team slider breakpoints: `data-slides='{"<min-width>":[slidesPerView, gap], …}'` on `.js-team`
  (homepage uses the default 0 / 767 / 880 / 1024 set).
- Scroll parallax: `data-parallax="<speed>"` on an element (active above 1024px).
- Background video: `data-youtube="<video id>"` on `.bg-video`.
- Project archive (`projects.html`, `gallery.html`): every project is in the page; `.js-project-archive`
  filters and pages them client-side. State is in the query string (`?type=&location=&budget=&paged=`),
  so links, reload and the back button work. `data-per-page` (6 / 9) and `data-loading-ms` (shimmer
  time before the list swaps, default 1000) are set on `.js-project-archive`. Project titles and buttons
  open `project-details.html` (the one details page in scope); location links stay `#`.
- Project details (`project-details.html`): Photos / Video / Floor Plans tabs (`.js-pd-tabs`, an accordion
  below 768px), photo + floor-plan lightbox (`.js-lightbox`: counter, fullscreen, zoom, share, keys, swipe),
  floor-plan Swiper (`.js-floorplans`), video popup (`data-video="<YouTube id>"`).
- Blog (`blog.html`, `blog-details.html`): there is one post page in scope, so every post title, date,
  recent post and Read More link opens `blog-details.html`; category, tag and author links go to `blog.html`.
  The sidebar (`.blog-sidebar`) is hidden at 1024px and below, as on the reference.
  `.js-share` links get the current page URL appended.
- Forms: the comment form (`.js-comment-form`) and contact form (`.js-contact-form`) have no backend in a
  static site, so submitting only runs the browser's required/email checks. Point `action` at your form
  service and remove the class to send them.
# pr_my_design
