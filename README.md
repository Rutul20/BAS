# BAS Grading Authority

Website for BAS, a trading card grading service. Visitors call or email for a quote; there is no submission form. Built with React 18, TypeScript, Tailwind CSS, and Vite.

## 🚀 Live Demo & Deployment

This project is configured for **automatic continuous deployment to GitHub Pages** via GitHub Actions.

- **Website**: `https://basgrading.in`, served by GitHub Pages. The domain is set in the repository's Settings > Pages.
- **GitHub Pages URL**: `https://rutul20.github.io/BAS/`
- Every push to the `main` branch automatically triggers `.github/workflows/deploy.yml` to build and deploy the latest version.

---

## 🛠️ Tech Stack

- **Framework**: React 18 with TypeScript (Strict typing enabled)
- **Styling**: Tailwind CSS plus `src/index.css`
- **Routing**: React Router 6 with SPA routing and automatic sub-path handling
- **Icons**: Lucide React
- **Build Tool**: Vite 5
- **CI/CD**: GitHub Actions (`actions/deploy-pages@v4`)

---

## Design

- **Color**: one fixed palette, Porcelain `#F8F7F4`, Black `#202020` and Burnt Red `#C84B31`, set at the top of `src/index.css`. The slab has its own black and gold label, painted in `src/components/slabFaces.ts`. Picking a card changes the slab, not the colors.
- **Slabs**: the main slab is a three.js model (`src/three/slab3d.ts`). The shelf and game slabs, and the fallback, are drawn in CSS 3D (`src/components/Slab.tsx` and the Slab part of `src/index.css`).
- **Type**: Anton for headings, Figtree for text.
- **Prices**: `src/data/plans.ts` holds the four plans, in rupees. The price board (`src/home/Pricing.tsx`) is commented out for now, in `src/home/HowItWorks.tsx`.
- **Contact details**: `src/data/contact.ts`.

---

## 💻 Local Development

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Rutul20/BAS.git
   cd BAS
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start local development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

5. **Preview production build locally**:
   ```bash
   npm run preview
   ```

---

## 📦 How to Push to GitHub

To push your local code to your GitHub repository:

```bash
git add .
git commit -m "feat: complete BAS grading authority platform with automatic deployment"
git push -u origin main
```

Once pushed, GitHub Actions will automatically build and publish your site to GitHub Pages.

---

## ⚙️ Enabling GitHub Pages (One-Time Setup)

In your GitHub repository:
1. Go to **Settings** > **Pages** (under "Code and automation" in the left sidebar).
2. Under **Build and deployment** > **Source**, select **GitHub Actions**.
3. That's it! Every future push to `main` will automatically deploy.
