# Praise Adeogun — Portfolio

React + TypeScript + Vite + Tailwind CSS v4 + React Router.

## Run it

```bash
npm install
npm run dev        # local development
npm run build      # type-check (tsc) + production build
npm run preview    # serve the production build locally
```

## Where things live (and the idea behind it)

Content is **data**, kept separate from the components that display it, so updating the
portfolio rarely means touching UI code.

| To change… | Edit… |
|---|---|
| Name, intro, About text, contact details, links | `src/data/site.ts` |
| Add or edit a project (or its case study) | `src/data/projects.ts` |
| Jobs / internships | `src/data/experience.ts` |
| Skills groups | `src/data/expertise.ts` |
| Education, certifications, recognition, leadership | `src/data/education.ts` |
| Technology names, logos and colours | `src/lib/tech.tsx` |
| Colours and fonts for light and dark themes | `src/index.css` (the `:root` and `.dark` blocks) |

### Add a project
Add one object to `projects` in `src/data/projects.ts`. Everything except title, summary,
status, tech and links is optional (cover, gallery, case study). `featured: true` plus a
`caseStudy` gives it a full row and its own page at `/projects/<slug>`; otherwise it
appears under "More projects". Put screenshots in `src/assets/img/`, import them in
`src/data/images.ts`.

### Update the resume
Replace `public/resume/Praise-Adeogun-Resume.pdf` with your new file (**same file name**)
and redeploy. Every Resume button uses the single `resumeUrl` in `site.ts`. To use a hosted
document instead, set `VITE_RESUME_URL`.

### Contact form (EmailJS)
The browser posts to the same-origin `/api/contact` Vercel Function. That function
validates inputs, applies a shared limit of 5 submissions per IP per 15 minutes using
Upstash Redis, then sends through the existing EmailJS service. It does not retry
failed sends. EmailJS private credentials and Upstash tokens are server-side only;
never prefix them with `VITE_` or commit them.

#### EmailJS setup
- Keep the existing service and template. In the template, **To Email** should be
  `spraiseadeogun2@gmail.com`; use `{{name}}`, `{{contact_label}}`, `{{contact}}`, and
  `{{message}}` in the body. Set **Reply-To** to `{{email}}` and keep **From Email**
  on the EmailJS default.
- In EmailJS **Account → Security**, keep Hybrid (or Server-side) API access enabled.
- The EmailJS free plan supports this integration within its monthly send quota; the
  dashboard shows the remaining request count.

#### Create Upstash Redis
1. Sign in at [Upstash Console](https://console.upstash.com/) and choose **Create
   Database** → **Redis**. Select the Free plan and a region close to your Vercel
   deployment.
2. Open the database and find **REST API**. Copy its REST URL and REST token; treat
   the token as a secret.

#### Configure environment variables
Set these six variables. Use the existing IDs/public key from EmailJS; obtain its
private key from EmailJS Account → Security. Do not paste the private key into code.

```text
EMAILJS_SERVICE_ID=
EMAILJS_TEMPLATE_ID=
EMAILJS_PUBLIC_KEY=
EMAILJS_PRIVATE_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

- **Locally:** create a root `.env.local` file (ignored by Git) and add the six values.
  Link the project once with `npx vercel link`, then run `npm run dev:vercel` to test
  both the Vite app and `/api/contact`. `npm run dev` alone runs Vite and does not
  provide the Vercel Function.
- **Vercel:** open Project → Settings → Environment Variables and add the same six
  values for the environments you use (Production and Preview, and Development if
  desired). Save and redeploy after changing them.

The `.env.example` file lists variable names only. For successful delivery, test the
deployed form and check EmailJS Email History. If submission fails, the form provides
a direct `mailto:` fallback.

### Themes
Light and dark are two separate palettes defined as CSS variables. Components use names like
`bg-bg`, `text-muted`, `border-line`, `text-accent`, never raw colours. The theme follows the
OS until the visitor picks one with the toggle; their choice is saved in `localStorage`.

## Deploying (Vercel)
Import the repo, framework preset **Vite**. `vercel.json` rewrites non-API paths to
`index.html` so direct links to `/projects/...` work while `/api/contact` reaches
the serverless function.

## Still to do before launch
- Add `og:image` and a canonical URL in `index.html` once you have a domain.
- Confirm the Sheda Academy link still works.
- Re-read the case-study wording in `projects.ts` for accuracy.
