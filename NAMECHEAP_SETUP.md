# Namecheap cPanel setup (PHP API + MySQL)

This site is a React + Vite frontend with a PHP 8 REST API and MySQL database hosted on Namecheap shared hosting. Production does **not** need Node.js.

The admin dashboard is labeled **GillTradeCorp Admin**. Public pages keep working from bundled static data if the API is not reachable yet (for example on a Vercel preview).

## What you will upload

After `npm run build`, `public_html/` should contain:

```
public_html/
  index.html
  .htaccess
  assets/
  api/
  uploads/
    categories/
    products/
    home/
```

- `dist/` from the Vite build becomes the site root (`index.html`, `assets/`, `.htaccess`)
- the repo `api/` folder goes to `public_html/api/`
- the repo `uploads/` folder goes to `public_html/uploads/`

## 1. Create the MySQL database

1. Log in to Namecheap **cPanel**.
2. Open **MySQL Databases**.
3. Create a database, for example `gilltrade`.
4. Create a database user and a strong password.
5. Add the user to the database with **All Privileges**.
6. Note the full names cPanel shows, such as `cpaneluser_gilltrade` and `cpaneluser_gtcadmin`.

## 2. Import the schema

1. Open **phpMyAdmin**.
2. Select the new database.
3. Open **Import**.
4. Choose `database/schema.sql` from this repository.
5. Click **Go**.

This creates `admins`, `categories`, `products`, and `home_settings`, and seeds the 7 catalog categories:

- formal-wear
- sports-wear
- work-wear
- sports-uniform
- health-care
- hospitality
- accessories

## 3. Configure the API

1. In File Manager, go to `public_html/api/` after upload (or prepare the folder locally first).
2. Copy `config.example.php` to `config.php`.
3. Edit `config.php`:

```php
'db_host' => 'localhost',
'db_name' => 'cpaneluser_gilltrade',
'db_user' => 'cpaneluser_gtcadmin',
'db_pass' => 'YOUR_DATABASE_PASSWORD',
'setup_token' => 'a-long-random-setup-token',
```

Never upload a real `config.php` into git. The file is ignored by `.gitignore`.

## 4. Create the admin login

There is **no public signup**. Create the first admin with one of these methods.

### Option A — SSH / Terminal (preferred)

```bash
php api/scripts/create_admin.php admin@yourdomain.com 'AStrongPassword'
```

Run that from `public_html` if `api/` is already uploaded. To reset the password later, run the same command again with the same email.

### Option B — one-time setup helper (no SSH)

1. Make sure `setup_token` in `config.php` is a unique secret.
2. Send a POST request to `https://yourdomain.com/api/setup.php` with JSON:

```json
{
  "email": "admin@yourdomain.com",
  "password": "AStrongPassword",
  "setup_token": "a-long-random-setup-token"
}
```

3. After success, **delete** `public_html/api/setup.php`. The helper refuses to run once an admin exists, but deleting it is still required.

Then open `https://yourdomain.com/admin/login`.

## 5. Build and upload the website

On your computer:

```bash
npm install
npm run build
```

In cPanel File Manager, open `public_html/` and upload:

1. Everything inside `dist/` (`index.html`, `assets/`, `.htaccess`, favicon files).
2. The `api/` folder to `public_html/api/`.
3. The `uploads/` folder to `public_html/uploads/`.

Confirm these files exist:

- `public_html/.htaccess` — React Router routes such as `/admin`, `/admin/login`, `/category/formal-wear`, and `/product/1` rewrite to `index.html`
- `public_html/api/.htaccess` — blocks web access to `config.php`
- `public_html/uploads/.htaccess` — blocks PHP execution in the uploads folder

`/api/` and `/uploads/` are served as real files and are not rewritten to the SPA.

## 6. Folder permissions

Set:

- `public_html/uploads` → `755`
- `public_html/uploads/categories` → `755`
- `public_html/uploads/products` → `755`
- `public_html/uploads/home` → `755`

If image upload fails, try `775` on those upload folders. Do **not** use `777` unless Namecheap support asks you to.

PHP must be 8.0 or newer. In cPanel, use **MultiPHP Manager** or **Select PHP Version** and enable `pdo_mysql`, `fileinfo`, and `mbstring`.

## 7. Check that it works

1. Visit `https://yourdomain.com/api/categories.php` — you should see JSON with the 7 categories.
2. Visit `https://yourdomain.com/` — Home should load categories from the API.
3. Visit `https://yourdomain.com/admin/login` and sign in.
4. In **GillTradeCorp Admin**:
   - upload category card/banner images
   - add products and mark some as Featured
   - swap the Home hero image

Uploaded files are stored under `/uploads/categories/`, `/uploads/products/`, or `/uploads/home/` and saved in MySQL as public paths such as `/uploads/products/abc123.jpg`.

## Local development

```bash
# Terminal 1: PHP API + uploads
php -S 127.0.0.1:8080 router.php

# Terminal 2: Vite
npm run dev
```

Vite proxies `/api` and `/uploads` to `http://127.0.0.1:8080`. Copy `api/config.example.php` to `api/config.php` and point it at a local MySQL database that has `database/schema.sql` imported.

## Troubleshooting

- **API returns “API is not configured”**: `public_html/api/config.php` is missing.
- **Login succeeds locally but not on the live site**: the site must be served over HTTPS so the Secure session cookie can be set, or you can test on HTTP only before SSL is active.
- **`/admin` shows the homepage or a 404**: `public_html/.htaccess` was not uploaded.
- **Images 404**: the `uploads/` folder is missing, or permissions block PHP from writing files.
- **CORS errors in local Vite**: keep the Vite origins in `cors_origins` inside `config.php`.
