# CapiArte

CapiArte is a web platform for Brazilian independent artists and commissioners — combining artist profiles, portfolios, commission queues, order tracking, mini-shops, community features, and art trades in one place.

> **Note:** The source code and filenames in this repository are in English, while the website interface itself remains in its original language (Brazilian Portuguese), with built-in language & currency switching for English (`EN`) and Spanish (`ES`) visitors.

---

## How to Use the Website

### For Visitors & Clients

1. **Explore Artists (`/`)**
   - Browse artists by style/category (Illustration, Chibi, VTuber, Emotes, OCs, Pixel art, RPG tokens, Animation, Design & logos, Shops).
   - Filter by Brazilian state (`Estado`) and city (`Cidade`), or use **I'm feeling lucky** (*Embaralhar*) to discover someone new.
   - Switch language with the `PT` / `EN` / `ES` buttons and approximate display currency (`BRL` / `USD` / `EUR`) with the menu next to them.
   - Save favorite artists locally using the bookmark icon.

2. **View an Artist Profile (`/<slug>`)**
   - Check the artist's queue status (*Comissões abertas*, *Lista de espera*, *Fila lotada*, or *Fila fechada*) and open slots.
   - Browse their portfolio (click any artwork for fullscreen view), price list, rules (*Desenho / não desenho*), and workflow stages.
   - Turn on push notifications (*Avisar quando abrir vaga*) to be notified when slots reopen.

3. **Place a Commission Order**
   - When an artist's queue is open, complete the 4-step form on their profile:
     1. Select commission type, optional linked character sheet, and number of characters.
     2. Describe your idea and add reference links.
     3. Enter your name and contact (Discord, Instagram, or email).
     4. Optionally apply a discount coupon, accept the artist's rules, and submit.
   - Save the **order code** shown at the end so you can track progress.

4. **Buy from an Artist's Shop**
   - Add digital or physical items to your cart right from the artist's profile (*Lojinha*).
   - Open the floating cart button, adjust quantities, enter your contact/delivery details (and optional coupon), and submit to receive a tracking code.

5. **Track an Order (`/track` or `/track/<code>`)**
   - Enter your order code to see each completed stage, the current stage, timestamps, and a link to leave a review once delivered.

6. **Use a Client Account (`/account`)**
   - Sign up or log in to keep all orders in one place (you can also link older orders using their tracking code).
   - **Loyalty Cards & Badges:** Earn stamps from delivered commissions and progress through *Estreante*, *Bronze*, *Prata*, *Ouro*, and *Platina* medals.
   - **Character Sheets & Journals:** Create public or private character sheets with up to 4 reference images and a character journal (*Diário*), and share your public client profile at `/client/<id>`.
   - **Private Messages & Community Chat:** Message artists privately or join their community chat when enabled.

7. **Leave a Review**
   - At the bottom of an artist's profile, rate your experience (1–5 stars). Include your order code to get the *cliente verificado* badge once approved by the artist.

---

### For Artists

1. **Create an Account or Log In (`/login`)**
   - Create your artist profile (with an access code while early access is active) and choose your custom link (`/<your-slug>`).

2. **Manage Your Studio (`/dashboard`)**
   - **Overview (*Início*):** Toggle your queue status (*aberta*, *lista de espera*, *fechada*), copy your profile link, track completion progress, enable push notifications, and broadcast announcements to followers.
   - **Orders (*Pedidos*):** View active, delivered, declined, and archived commission/shop orders, advance them stage by stage, or copy the client's tracking link.
   - **Profile (*Perfil*):** Edit display name, slug, city, theme, bio, style tags, price list, slot count, workflow stages, rules, social links, and optional webhook.
   - **Images (*Imagens*):** Upload and crop your avatar (1:1), banner (3:1), and up to 12 portfolio pieces using the built-in image editor (auto-exports WebP; keeps animated GIFs intact).
   - **Feedbacks:** Approve, hide, or delete reviews left on your profile.
   - **Community (*Comunidade*):** Toggle community chat, configure loyalty card goals and rewards, create discount coupons, manage member stamps/balances/mute status, and reply to private messages.
   - **Shop (*Lojinha*):** Add up to 24 digital or physical items with prices, stock counts, descriptions, and cropped photos.
   - **Art Trades (*Trocas*):** Register your OCs with up to 3 reference images, join active team events, and manage received/sent trade artwork.

---

### Art Trades (`/trades`)

- Artists can browse OCs open for drawing, submit handmade artwork (no AI) with finish levels (*Rascunho*, *Lineart*, *Colorido*, *Acabada*) and optional background bonus, and earn points during team events.

### Support & Privacy

- **Support (`/support`):** Ways to support the project.
- **Privacy & Terms (`/privacy`):** Platform privacy and terms of use.

---

## Project Structure

```text
.
├── index.html            # Main discovery / explore page
├── profile.html          # Public artist profile, shop, order form & community
├── dashboard.html        # Artist management dashboard
├── login.html            # Artist sign up / login
├── account.html          # Client account, orders, loyalty cards, OCs & chat
├── client.html           # Public client profile & character sheets
├── track.html            # Order tracking page
├── trades.html           # Art trades showcase & team events
├── support.html          # Project support page
├── privacy.html          # Privacy & terms page
├── sw.js                 # Service worker (offline cache & push notifications)
├── manifest.webmanifest  # PWA manifest
├── _redirects            # Cloudflare Pages routing & legacy URL redirects
├── _headers              # Cloudflare Pages HTTP headers
├── css/
│   └── cap.css           # Stylesheet
├── js/
│   ├── cap.js            # Core API, routing, auth, push & UI helpers
│   ├── badges.js         # Medal tiers, SVGs & loyalty card renderer
│   ├── editor.js         # Built-in image cropper / WebP exporter
│   ├── language.js       # PT / EN / ES UI translation & currency switcher
│   ├── site-editor.js    # Live admin visual editor
│   ├── dashboard.js      # Artist dashboard logic
│   ├── profile.js        # Artist profile, shop, order & community logic
│   ├── account.js        # Client account logic
│   ├── client.js         # Public client profile logic
│   └── trades.js         # Art trades & events logic
├── icons/                # Favicons & PWA icons
└── img/                  # Banners & mascot artwork
```

## Local Development

This is a static frontend with no build step or package manager required. You can serve it locally with any static HTTP server, for example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser. By default, when served on `localhost` or `127.0.0.1`, `js/cap.js` sends `/api/*` requests to the current origin; in production it points to the hosted Cloudflare Worker backend.

## License

This project is licensed under the [MIT License](LICENSE).
