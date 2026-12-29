# Burger Studio

A burger shop with online ordering and an admin, built with Next.js (App Router), JavaScript, Tailwind CSS,
GSAP, Framer Motion and Lenis. Data is kept in SQLite through Node's built-in `node:sqlite`, so there is no
database server to install. Node prints an "ExperimentalWarning" about it, which is harmless.

```bash
npm install
npm run dev            # http://localhost:3000
npm run lint
npm run build
npm run admin:create   # add an admin, or reset a password
```

## Admin

Open `/admin`. In development the first visit asks you to create the owner account. On a live server that
page is switched off, so use `npm run admin:create` there.

- **Dashboard**: today's sales, the last 14 days and the most ordered burgers
- **Orders**: kitchen board, full history with search, printable tickets, CSV download
- **Menu**: burgers, photos, prices, sold out, order on the page, extras, chips and drinks
- **Offers**: promo codes, the meal deal, and build your own
- **Customers**: built from past orders
- **Settings**: taking orders, delivery prices, opening hours, contact details, sample orders, password

## Data

Everything is in `data/`: the database `burger-studio.db` and uploaded photos in `uploads/`. It is created on
first run, filled with the starting menu from `lib/menu-defaults.js`, and ignored by git. After that, change
prices and details in the admin, not in the code.

- Set `DATA_DIR` to keep the folder somewhere else.
- To back up, stop the server and copy the whole folder, including any `-wal` file.
- The host needs a disk that survives restarts, such as a VPS or a container with a volume. Serverless hosts
  such as Vercel don't keep files, so the database would have to change first. All queries are in `lib/server`
  and `app/(admin)/admin/actions.js`.

## Where things are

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

Images: `public/images/burger` holds the cut-out ingredients, `public/images/menu` the cut-out burgers,
`public/images/photos` the full photos, and `assets/originals` the untouched source files.

## Before launch

- Replace the placeholder phone, address, hours and links in Settings, and remove any sample orders.
- Check the story, FAQ, ingredient and privacy text is true for you.
- Set `NEXT_PUBLIC_SITE_URL` to your domain so share images and the sitemap use it.
- Serve the site over HTTPS. The admin sign-in cookie needs it in production.
- Customers pay on delivery or pickup. Online card payment, and email or text updates, are not built.
