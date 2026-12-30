<div align="center">

# 🍔 Burger Studio

**A burger shop with online ordering, a build-your-own burger maker and a full admin.**

![Next.js](https://img.shields.io/badge/Next.js_16-7A1F06?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-7A1F06?style=for-the-badge&logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-7A1F06?style=for-the-badge&logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-7A1F06?style=for-the-badge&logo=gsap&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-7A1F06?style=for-the-badge&logo=sqlite&logoColor=white)

[Screenshots](#screenshots) · [Features](#features) · [Getting started](#getting-started) · [Project structure](#project-structure) · [Deployment](#deployment)

<img src="docs/screenshots/hero.webp" alt="Burger Studio home page: the words HOT MESS above a stacked bacon cheeseburger" width="100%">

</div>

## Screenshots

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/layers.webp" alt="The hero burger separated into its layers, with the sesame bun described">
      <p align="center"><b>Scroll to take it apart</b><br>The hero burger separates layer by layer</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/build.webp" alt="The build your own page with a stacked burger and a live price">
      <p align="center"><b>Build your own</b><br>Stack any layers and watch the price update</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/menu.webp" alt="The menu page with category filters and The Tower burger">
      <p align="center"><b>Menu</b><br>Burgers, chips and drinks, with filters</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/admin.webp" alt="The admin dashboard showing sales, a 14-day chart and the most ordered items">
      <p align="center"><b>Admin dashboard</b><br>Shown with the built-in sample orders</p>
    </td>
  </tr>
</table>

<div align="center">
  <img src="docs/screenshots/mobile.webp" alt="Three phone screens: the home page, the separated burger and a drink page" width="80%">
  <p><b>Designed for phones too</b></p>
</div>

## Features

### For customers

- **Animated hero** that takes a burger apart as you scroll
- **Custom burgers**: change any burger on the menu, or build one from the bun up
- **Meal deal and promo codes**, applied to the total as you order
- **Delivery or pickup**, with payment when the food is handed over
- **Order tracking** that follows an order from the kitchen to the door

### For the shop

| Section | What it does |
| --- | --- |
| **Dashboard** | Today's sales, the last 14 days and the most ordered items |
| **Orders** | Kitchen board, searchable history, printable tickets and CSV download |
| **Menu** | Burgers, photos, prices, sold out, page order, extras, chips and drinks |
| **Offers** | Promo codes, the meal deal and build your own |
| **Customers** | A customer list built from past orders |
| **Settings** | Taking orders, delivery prices, opening hours, contact details, sample orders and password |

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router), React 19, JavaScript |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) |
| Motion | [GSAP](https://gsap.com), [Framer Motion](https://motion.dev), [Lenis](https://github.com/darkroomengineering/lenis) |
| Data | SQLite through Node's built-in `node:sqlite`, so there is no database server to install |
| Images | [sharp](https://sharp.pixelplumbing.com) |

## Getting started

You need [Node.js](https://nodejs.org) 22.13 or newer.

```bash
git clone https://github.com/Udonwajnr/burger-studio.git
cd burger-studio
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) for the shop and [localhost:3000/admin](http://localhost:3000/admin)
for the admin. In development, the first visit to the admin asks you to create the owner account.

The database is created on first run and filled with a starting menu. To try the admin with some data in it,
load the sample orders from **Settings**.

> [!NOTE]
> Node may print an `ExperimentalWarning` about SQLite. It is harmless.

### Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Check the code with ESLint |
| `npm run admin:create` | Add an admin, or reset a password |

### Environment variables

Both are optional in development.

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public address, used by share images and the sitemap | `http://localhost:3000` |
| `DATA_DIR` | Folder for the database and uploaded photos | `data/` |

## Project structure

```text
app/
  (shop)/          Customer pages: home, menu, build, checkout, order tracking
  (admin)/admin/   Admin pages and their server actions
components/        Home, shop, admin, layout and shared UI components
lib/               Menu, pricing and ingredient rules
  server/          Database, sign-in, orders and reports
public/images/     Images used by the site
assets/originals/  Untouched source photos
scripts/           Command-line tools
```

<details>
<summary><b>Where to change things</b></summary>

<br>

Change prices, menu items and shop details in the admin, not in the code. `lib/menu-defaults.js` is only used
to fill a new database.

| To change | Edit |
| --- | --- |
| Shop name and site address | `lib/site.js` |
| Order prices and rules | `lib/order.js`, `lib/server/orders.js` |
| Database tables | `lib/server/db.js` |
| Sign-in and sessions | `lib/server/auth.js` |
| How ingredient photos stack | `lib/ingredients.js` |
| Hero captions and starting positions | `components/home/heroContent.js` |
| Hero scroll timeline | `components/home/Hero.js` |
| Colours and fonts | `app/globals.css`, `app/layout.js` |

In `public/images`, `burger` holds the cut-out ingredients, `menu` the cut-out burgers, `photos` the full
photos and `sides` the chips and drinks.

</details>

## Deployment

The database and uploaded photos live on disk in `data/`, which git ignores. **The host needs a disk that
survives restarts**, such as a VPS or a container with a volume. Serverless hosts such as Vercel don't keep
files, so the database would have to be replaced first. All queries are in `lib/server` and
`app/(admin)/admin/actions.js`.

To back up, stop the server and copy the whole data folder, including any `-wal` file.

### Before launch

- [ ] Set `NEXT_PUBLIC_SITE_URL` to your domain.
- [ ] Serve the site over HTTPS. The admin sign-in cookie needs it in production.
- [ ] Create an admin with `npm run admin:create`. The setup page is switched off on a live server.
- [ ] Replace the placeholder phone, address, hours and links in **Settings**.
- [ ] Remove any sample orders.
- [ ] Check that the story, FAQ, ingredient and privacy text is true for your shop.

Online card payment, and email or text updates, are not built.
