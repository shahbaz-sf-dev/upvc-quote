# uPVC Window Quotation: multi-business app

Free hosting on **Netlify**, with login and database on **Firebase (Spark, free)**. No card is needed for either.

## Pages

| Page | Who uses it | What it does |
|---|---|---|
| `admin.html` | You only | Onboard businesses (username + password), activate/deactivate, reset passwords |
| `index.html` | Businesses | Sign in with the username and password you gave them |
| `profile.html` | Businesses | Logo, shop name, tagline, address, phone, email, GST no., products with descriptions (2-track, 3-track, louvers, doors…), glass/colour add-ons, GST %, terms, change password |
| `quote.html` | Businesses | Make quotations with window sketches, save them, reopen from "My quotes", download or share the PDF |

Only you can create business logins. Each business sees only its own profile and quotes.

---

## Setup

### Step 1: Create the Firebase project
1. Go to https://console.firebase.google.com and create a project. You can turn Analytics off.
2. Skip any "Upgrade" or "Blaze" prompts. Don't open **Storage**, **App Hosting**, **Functions** or **SQL Connect**; those are the parts that need a paid plan.

### Step 2: Register the web app
1. On the project home page, click the web icon **`</>`**. Enter a nickname and click **Register app**. Leave Firebase Hosting unticked.
2. Copy the `firebaseConfig` values into `public/firebase-config.js`.

### Step 3: Turn on email sign-in
Go to **Build → Authentication → Get started → Sign-in method** and enable **Email/Password** only.

### Step 4: Create your admin account
1. Go to **Authentication → Users → Add user**.
2. Enter your email (in lowercase) and a strong password.
3. Put the same email in **both**:
   - `public/firebase-config.js` → `ADMIN_EMAIL = "your@email.com"`
   - `firestore.rules` → the line `request.auth.token.email == 'your@email.com'`

### Step 5: Create the database and paste the rules
1. Go to **Build → Firestore Database → Create database**. Choose **Standard** edition, **asia-south1 (Mumbai)** and **production mode**.
2. Open the **Rules** tab, replace everything with the contents of `firestore.rules` (with your email in it) and click **Publish**.

### Step 6: Put the app on Netlify
1. Sign up at https://app.netlify.com. The free plan needs no card.
2. Go to **Projects → Add new project → Deploy manually** and drag in the **`public`** folder.
3. Rename it under **Project configuration → Change project name**, for example `sharma-quotes` → `https://sharma-quotes.netlify.app`.

### Step 7: Let Firebase trust your Netlify address
Go to **Authentication → Settings → Authorized domains → Add domain** and enter `sharma-quotes.netlify.app` (use your own address, without https://).

### Step 8: Onboard your first business
1. Open `https://<your-site>.netlify.app/admin.html` and sign in with your admin email.
2. Fill in **Onboard a business**: business name, username, and password (tap **Generate** for a random one). Then tap **Create business login**.
3. Tap **Copy login details** or **Send on WhatsApp** to send them their link, username and password.

### Step 9: What the business does
1. Opens the link and signs in.
2. Goes to **Business profile**: uploads the logo, enters shop details and GST number, and edits product names, rates and descriptions.
3. Goes to **Quotation**: adds the customer, then adds windows by picking a product, entering sizes and quantity. Then taps **PDF** or **Share**.

---

## Managing businesses (admin page)
- **Deactivate** a business to block its login straight away. Its data is kept. Tap **Activate** to restore access.
- **Reset password**: tap it, enter or generate a new password, and tap **Save**, then send them the new details. The old password stops working. The old login stays listed under Firebase Authentication → Users and can be deleted there if you like; it can't reach any data.
- A business can change its own password under **Business profile → Change password**.

## Updating the app
Edit the files, then go to Netlify → your project → **Deploys** and drag the `public` folder in again. If you change `firestore.rules`, paste it into the Firestore **Rules** tab and click **Publish**.

## How data is stored (Firestore)
```
usernames/{username}           → hidden login email, used by the sign-in page
logins/{firebaseUserId}        → which business this login belongs to
businesses/{businessId}        → name, username, active, profile (logo, address, GST…), settings (products, rates, terms)
businesses/{businessId}/quotes/{quoteId} → customer, windows, totals
```
The logo is stored in the business record (resized to at most 600×300 px), so no paid Storage plan is needed.

## Good to know
- **Free limits:** Firestore allows 20,000 writes and 50,000 reads a day, plus 1 GiB of storage. Netlify gives 300 credits a month, and each re-deploy uses about 15. That's enough for many small businesses.
- **PDF text:** the PDF uses a standard font, so it prints "Rs." instead of ₹. Text in Hindi or other Indian scripts (in descriptions, names and so on) won't print correctly. Use English for anything that goes on the PDF.
- **Offline:** with no network, quotes are kept on the phone and sync when the connection returns.
