LUXORA: Premium Jewellery E-Commerce Platform

LUXORA is a luxury jewellery e-commerce platform. Customers browse rings, necklaces, earrings, and bracelets online, buy them with a secure Razorpay payment, and collect their orders from a physical store. The project includes a customer storefront, an authenticated account area, a four-step checkout, and a separate admin dashboard.

Features

Storefront

Homepage with hero section, category shortcuts, featured products, new arrivals, best sellers, exclusive collections, testimonials, newsletter signup, and an Instagram-style gallery

Category listing pages for Rings, Necklaces, Earrings, and Bracelets

Live search with suggestions

Filtering by category, price range, material, gold purity, availability, and discount, with sorting by price, newest, best selling, and popularity. Filters combine and update results without a full page reload

Product detail pages with image zoom, quantity selector, reviews, ratings, related products, and store pickup information

Shopping and checkout

Cart that persists for guests in LocalStorage and merges into the account cart on login

Stock validation and coupon support, with total savings shown in the cart summary

Four-step checkout: customer details, order summary, store pickup slot selection, and payment

Accounts

Registration, login, logout, forgot password, and password reset

Profile editing, saved addresses, order history, wishlist, and an account dashboard

Admin panel

Dashboard with sales totals, order counts, recent transactions, and analytics

Management of products, images, categories, materials, prices, discounts, stock, orders, pickup schedules, customers, stores, coupons, reviews, and sales reports

Role-based access control

Tech Stack

Layer

Technology

Frontend

HTML5, CSS3, JavaScript (ES6+), Bootstrap 5, Font Awesome, Google Fonts

Backend

PHP 8+ with an MVC-style structure

Database

MySQL with PDO prepared statements

Payments

Razorpay (UPI, cards, net banking, and other methods)

Client state

LocalStorage (guest cart), AJAX / Fetch API

Sessions

PHP sessions with regeneration and secure cookies

Project Structure

luxora/
├── public/              # Web root: index.php front controller, css, js, images
├── app/
│   ├── Controllers/     # Storefront, account, checkout, and admin controllers
│   ├── Models/          # Database access and business logic
│   ├── Views/           # Page templates and partials
│   ├── Middleware/      # Auth, CSRF, and admin role checks
│   ├── Services/        # Razorpay, invoices, inventory, and coupon logic
│   └── Core/            # Router, database connection, session, and validation
├── config/              # Application and payment configuration (no secrets committed)
├── database/
│   └── database.sql     # Schema with tables, keys, indexes, and constraints
├── storage/             # Uploaded product images and generated invoices
└── README.md

Database

The MySQL schema is normalized and covers these tables: users, admins, categories, materials, products, product_images, cart_items, wishlists, stores, pickup_slots, orders, order_items, payments, coupons, reviews, newsletter_subscribers, and password_resets. Tables use primary and foreign keys, indexes, unique constraints, and created and updated timestamps.

Order Lifecycle

Orders move through these statuses:

Payment Pending

Payment Successful

Order Confirmed

Preparing for Pickup

Ready for Pickup

Collected

Cancelled

An order is created only after Razorpay payment is verified on the server.

Payment Security

Razorpay orders are created on the backend, and product prices are read from the database, never from the client

Payment signatures are verified on the server before an order is confirmed

Stock is checked inside a database transaction before the order is finalized

Duplicate payment processing is prevented, and failed or cancelled payments are handled explicitly

Transaction IDs are stored. Card details are never stored

Secret keys stay on the server and are never sent to the browser

Security Measures

PDO prepared statements against SQL injection

Output escaping against XSS

CSRF tokens on all state-changing forms

Passwords hashed with password_hash() and verified with password_verify()

Session ID regeneration on login and privilege changes

Secure, HTTP-only cookies

Server-side validation of all input

Authentication middleware for customer pages and role-based authorization for admin pages

Getting Started

Requirements

PHP 8.0 or newer with the pdo_mysql, mbstring, json, and openssl extensions

MySQL 8.0 or newer (or MariaDB 10.5 or newer)

A web server such as Apache with mod_rewrite, or the PHP built-in server for local development

A Razorpay account with test API keys

Git

Installation

Clone the repository:

git clone <repository-url> luxora
cd luxora

Create the database and import the schema:

mysql -u root -p -e "CREATE DATABASE luxora CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p luxora < database/database.sql

Copy the environment template and fill in your values:

cp config/app.example.php config/app.php

Set the database credentials, the application URL, and your Razorpay test keys. Do not commit this file.

Point the web server's document root at public/. For local development, run:

php -S localhost:8000 -t public

Open http://localhost:8000 in your browser.

Creating an Admin Account

Admin accounts are not created through public registration. Insert one directly into the admins table with a hashed password generated by PHP:

php -r "echo password_hash('your-strong-password', PASSWORD_DEFAULT), PHP_EOL;"

Use the output as the password hash in the admins table.

Testing Payments

Use Razorpay's test mode and test credentials. Do not use live keys in development.

Configuration

Setting

Purpose

DB_HOST, DB_NAME, DB_USER, DB_PASS

MySQL connection

APP_URL

Base URL of the site

RAZORPAY_KEY_ID

Razorpay public key ID

RAZORPAY_KEY_SECRET

Razorpay secret key (server-side only)

RAZORPAY_WEBHOOK_SECRET

Secret for verifying webhook signatures

Contributing

Create a feature branch from main.

Keep frontend, backend, and database changes separated by layer.

Use prepared statements for every database query.

Run the application locally and test checkout in Razorpay test mode before opening a pull request.

Describe what changed and why in the pull request.

Security Reporting

If you find a security issue, please report it privately to the maintainers rather than opening a public issue.

License

Add your license here. For a proprietary project, state "All rights reserved."
