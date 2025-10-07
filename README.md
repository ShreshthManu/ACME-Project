# SMS E-Commerce Platform

A full-stack e-commerce platform built with **Node.js**, **Express**, **MySQL**, and **Vanilla JavaScript** with **Bootstrap** for styling. This application allows **customers** to browse products, manage a shopping cart, and place orders (COD), while **vendors** can upload, edit, and delete products.

---

## Table of Contents

- [SMS E-Commerce Platform](#sms-e-commerce-platform)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
    - [Customer](#customer)
    - [Vendor](#vendor)
    - [Authentication](#authentication)
  - [Tech Stack](#tech-stack)
  - [Project Structure](#project-structure)
  - [Setup Instructions](#setup-instructions)
  - [API Endpoints](#api-endpoints)
    - [Auth](#auth)
    - [Product (Vendor)](#product-vendor)
    - [Customer](#customer-1)
  - [Frontend Pages](#frontend-pages)
  - [Usage](#usage)
  - [License](#license)

---

## Features

### Customer

* View all products from vendors
* Add products to cart
* Remove items from cart
* Place COD orders
* Track order status

### Vendor

* Upload new products
* View and edit products
* Delete products

### Authentication

* JWT-based authentication
* Role-based access: Vendor / Customer
* Signup and Login functionality

---

## Tech Stack

* **Backend:** Node.js, Express.js
* **Database:** MySQL
* **Authentication:** JWT, bcrypt
* **Frontend:** HTML, CSS, JavaScript
* **Styling:** Bootstrap 5

---

## Project Structure

```
project/
└── apiserver/
    ├── public/
    │   ├── uploads(img directory)
    │   ├── customer-menu.html
    │   ├── customer-view.html
    │   ├── edit-upload.html
    |   ├── cart-view.html
    │   ├── login.html
    │   ├── signup.html
    │   ├── track-order.html
    │   ├── upload.html
    │   └── view-upload.html
    ├── auth.js
    ├── connection.js
    ├── customer.js
    ├── index.js
    └── product.js
```

---

## Setup Instructions

1. **Clone the repository**

```bash
git clone <repo-url>
cd project/apiserver
```

2. **Install dependencies**

```bash
npm install express
npm install mysql
npm install bcrypt
npm install cors
npm install jsonwebtoken
npm install path
npm install bcryptjs
npm install url
npm install multer
```

3. **Configure MySQL Database**

```sql
CREATE DATABASE acme25_jul;

USE acme25_jul;

CREATE TABLE user (
  userid INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('vendor','customer') NOT NULL
);

CREATE TABLE product (
  pid INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  detail TEXT,
  owner INT,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(owner) REFERENCES user(userid)
);

CREATE TABLE cart (
  cart_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT,
  product_id INT,
  quantity INT,
  UNIQUE KEY unique_cart (customer_id, product_id),
  FOREIGN KEY(customer_id) REFERENCES user(userid),
  FOREIGN KEY(product_id) REFERENCES product(pid)
);

CREATE TABLE orders (
  order_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT,
  total_amount DECIMAL(10,2),
  status VARCHAR(50),
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(customer_id) REFERENCES user(userid)
);

CREATE TABLE order_items (
  item_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT,
  product_id INT,
  vendor_id INT,
  quantity INT,
  price DECIMAL(10,2),
  FOREIGN KEY(order_id) REFERENCES orders(order_id),
  FOREIGN KEY(product_id) REFERENCES product(pid),
  FOREIGN KEY(vendor_id) REFERENCES user(userid)
);
```

4. **Run the server**

```bash
node index.js
```

5. **Access the app**
   Open your browser and navigate to:

```
http://localhost:3000/login.html
```

---

## API Endpoints

### Auth

* `POST /auth/signup` → Signup
* `POST /auth/login` → Login

### Product (Vendor)

* `POST /product/add` → Add product
* `GET /product/view` → View vendor products
* `PUT /product/edit/:pid` → Edit product
* `DELETE /product/delete/:pid` → Delete product

### Customer

* `GET /customer/products` → Get all products
* `POST /customer/cart/add` → Add to cart
* `GET /customer/cart/view` → View cart
* `DELETE /customer/cart/remove/:cart_id` → Remove from cart
* `POST /customer/order/place` → Place COD order
* `GET /customer/order/track` → Track orders

---

## Frontend Pages

* **Login / Signup:** `login.html`, `signup.html`
* **Customer Dashboard:** `customer-menu.html`
* **Product Browsing:** `customer-view.html`
* **Cart Management:** `cart-view.html`
* **Track Orders:** `track-order.html`
* **Vendor Product Upload:** `upload.html`
* **Vendor Product Management:** `view-upload.html`, `edit-upload.html`

---

## Usage

1. Signup as **vendor** or **customer**.
2. Vendor: Add and manage products.
3. Customer: Browse products, add to cart, and place COD orders.
4. Track your order status via **Track Orders** page.

---

## License

This project is **MIT Licensed**.
"# ACME-Project" 
