# PG Stay – Student Accommodation Website

A fully functional, responsive student PG (Paying Guest) accommodation platform built with
HTML, CSS, Bootstrap, JavaScript (AJAX), PHP, MySQL, and React.

---

## Project Structure

```
pg-accommodation/
├── index.html              ← Home page (hero, featured listings)
├── listing.html            ← Property listing page with filters
├── property-detail.html    ← Individual property detail page
├── shortlist.html          ← User's saved/shortlisted properties
│
├── css/
│   └── style.css           ← Custom CSS (CSS variables, component styles)
│
├── js/
│   └── main.js             ← All AJAX, auth, filter, interest-toggle logic
│
├── php/
│   ├── config.php          ← DB connection config (edit credentials here)
│   ├── auth.php            ← Login / Signup / Logout / Session status
│   └── properties.php      ← Property CRUD API (list, detail, interest, shortlist)
│
├── react/
│   └── shortlist-component.html ← React-powered shortlist page with filtering
│
├── sql/
│   └── schema.sql          ← Full DB schema + seed data
│
└── images/
    ├── placeholder.jpg     ← SVG placeholder for missing images
    ├── hero-illustration.svg
    └── prop1–prop6.jpg     ← Add your own property images here
```

---

## Setup Instructions

### 1. Prerequisites
- PHP 8.0+
- MySQL 5.7+ or MariaDB 10+
- A local server (XAMPP / WAMP / Laragon) or any PHP hosting

### 2. Database Setup
```sql
-- In your MySQL client or phpMyAdmin:
source /path/to/pg-accommodation/sql/schema.sql
```

### 3. Configure Database
Edit `php/config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');       // Your MySQL username
define('DB_PASS', '');           // Your MySQL password
define('DB_NAME', 'pg_accommodation');
```

### 4. Place Files
- Copy the `pg-accommodation/` folder into your web server root
  - XAMPP: `C:/xampp/htdocs/pg-accommodation/`
  - WAMP:  `C:/wamp/www/pg-accommodation/`

### 5. Add Property Images (optional)
Add images named `prop1.jpg` through `prop6.jpg` in the `images/` folder.
Recommended size: 800×500px.

### 6. Open in Browser
```
http://localhost/pg-accommodation/
```

### 7. React Component (Shortlist)
The React-powered shortlist page is at:
```
http://localhost/pg-accommodation/react/shortlist-component.html
```

---

## Features

| Feature | Implementation |
|---|---|
| Responsive layout | Bootstrap 5 + custom CSS |
| Property listing | AJAX fetch from PHP/MySQL |
| City / gender / budget filters | AJAX (no page reload) |
| Property detail page | Dynamic rendering via JS |
| User authentication | PHP sessions + bcrypt passwords |
| Shortlist / Interest toggle | AJAX POST, instant UI update |
| React shortlist page | React 18 CDN, functional components, hooks |
| Database | MySQL with 5 normalized tables |
| Loading states | Skeleton shimmer animation |
| Toast notifications | Custom Bootstrap-based toasts |

---

## Database Tables

| Table | Description |
|---|---|
| `users` | Registered students (id, name, email, password, phone) |
| `properties` | PG listings (id, name, city, address, price, gender, rating, ...) |
| `amenities` | Amenity master (id, name) |
| `property_amenities` | Many-to-many join between properties and amenities |
| `interested_users` | Shortlist/interest records (user_id, property_id) |

---

## Tech Stack

- **Frontend**: HTML5, CSS3, Bootstrap 5, JavaScript (ES2020)
- **Backend**: PHP 8 (procedural, no framework)
- **Database**: MySQL with prepared statements (SQL injection safe)
- **Advanced**: AJAX (Fetch API), React 18 (CDN), Bootstrap modals/toasts
- **Security**: bcrypt password hashing, PDO-prepared statements, session management

---

## Deployment

For live deployment:
1. Upload all files to your hosting provider (e.g. InfinityFree, 000webhost, cPanel host)
2. Import `sql/schema.sql` via phpMyAdmin
3. Update `php/config.php` with production DB credentials
4. Ensure PHP sessions are enabled on the server

---

*Built for Internshala Trainings – Student Accommodation Project*
