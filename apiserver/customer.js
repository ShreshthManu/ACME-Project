import express from "express";
import connection from "./connection.js";
import { verifyToken } from "./auth.js";

const router = express.Router();
export default router;

// ---------------------------
// 1️⃣ Get all products from all vendors (with image)
// ---------------------------
router.get("/products", verifyToken, (req, res) => {
    const query = `
        SELECT p.pid, p.name, p.price, p.detail, p.image, u.username AS vendor_name
        FROM product p
        JOIN user u ON p.owner = u.userid
    `;
    connection.query(query, (err, results) => {
        if (err) return res.status(500).json({ error: true, message: "Database Error" });
        res.status(200).json({ error: false, data: results });
    });
});

// ---------------------------
// 2️⃣ Add product to cart
// ---------------------------
router.post("/cart/add", verifyToken, (req, res) => {
    const customerId = req.user.id;
    const { product_id, quantity } = req.body;
    if (!product_id || !quantity) return res.status(400).json({ error: true, message: "Missing product_id or quantity" });

    const query = `
        INSERT INTO cart (customer_id, product_id, quantity) 
        VALUES (?, ?, ?) 
        ON DUPLICATE KEY UPDATE quantity = quantity + ?
    `;
    connection.query(query, [customerId, product_id, quantity, quantity], (err) => {
        if (err) return res.status(500).json({ error: true, message: "Database Error" });
        res.status(200).json({ error: false, message: "Product added to cart" });
    });
});

// ---------------------------
// 3️⃣ View cart (with product image)
// ---------------------------
router.get("/cart/view", verifyToken, (req, res) => {
    const customerId = req.user.id;
    const query = `
        SELECT c.cart_id, c.product_id, c.quantity, p.name, p.price, p.detail, p.image
        FROM cart c
        JOIN product p ON c.product_id = p.pid
        WHERE c.customer_id = ?
    `;
    connection.query(query, [customerId], (err, results) => {
        if (err) return res.status(500).json({ error: true, message: "Database Error" });
        res.status(200).json({ error: false, data: results });
    });
});

// ---------------------------
// 4️⃣ Remove item from cart
// ---------------------------
router.delete("/cart/remove/:cart_id", verifyToken, (req, res) => {
    const customerId = req.user.id;
    const { cart_id } = req.params;
    const query = "DELETE FROM cart WHERE cart_id = ? AND customer_id = ?";
    connection.query(query, [cart_id, customerId], (err, result) => {
        if (err) return res.status(500).json({ error: true, message: "Database Error" });
        if (result.affectedRows === 0) return res.status(404).json({ error: true, message: "Cart item not found" });
        res.status(200).json({ error: false, message: "Item removed from cart" });
    });
});

// ---------------------------
// 5️⃣ Place order (with product images)
// ---------------------------
router.post("/order/place", verifyToken, (req, res) => {
    const customerId = req.user.id;

    const fetchCartQuery = `
        SELECT c.cart_id, c.product_id, c.quantity, p.price, p.owner AS vendor_id, p.image
        FROM cart c
        JOIN product p ON c.product_id = p.pid
        WHERE c.customer_id = ?
    `;
    connection.query(fetchCartQuery, [customerId], (err, cartItems) => {
        if (err) return res.status(500).json({ error: true, message: "Database Error" });
        if (cartItems.length === 0) return res.status(400).json({ error: true, message: "Cart is empty" });

        let totalAmount = 0;
        cartItems.forEach(item => totalAmount += item.price * item.quantity);

        const insertOrderQuery = "INSERT INTO orders (customer_id, total_amount, status) VALUES (?, ?, ?)";
        const status = "Pending";
        connection.query(insertOrderQuery, [customerId, totalAmount, status], (err, result) => {
            if (err) return res.status(500).json({ error: true, message: "Database Error" });

            const orderId = result.insertId;

            const orderItemsValues = cartItems.map(item => [orderId, item.product_id, item.vendor_id, item.quantity, item.price]);
            const insertOrderItemsQuery = "INSERT INTO order_items (order_id, product_id, vendor_id, quantity, price) VALUES ?";
            connection.query(insertOrderItemsQuery, [orderItemsValues], (err) => {
                if (err) return res.status(500).json({ error: true, message: "Database Error" });

                const cartIds = cartItems.map(item => item.cart_id);
                const deleteCartQuery = "DELETE FROM cart WHERE cart_id IN (?)";
                connection.query(deleteCartQuery, [cartIds], (err) => {
                    if (err) return res.status(500).json({ error: true, message: "Database Error" });

                    res.status(200).json({
                        error: false,
                        message: "Order placed successfully (COD)",
                        order_id: orderId,
                        total_amount: totalAmount,
                        products: cartItems.map(item => ({ product_id: item.product_id, image: item.image }))
                    });
                });
            });
        });
    });
});

// ---------------------------
// 6️⃣ Track orders (with product images)
// ---------------------------
router.get("/order/track", verifyToken, (req, res) => {
    const customerId = Number(req.user.id);

    const query = `
        SELECT 
            o.order_id,
            o.status,
            o.total_amount,
            o.created_date,
            GROUP_CONCAT(CONCAT(IFNULL(p.name, 'Unknown'), '||', IFNULL(p.image, ''))) AS products
        FROM orders o
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        LEFT JOIN product p ON oi.product_id = p.pid
        WHERE o.customer_id = ?
        GROUP BY o.order_id
        ORDER BY o.created_date DESC
    `;

    connection.query(query, [customerId], (err, results) => {
        if (err) return res.status(500).json({ error: true, message: "Database Error", details: err });

        const formattedResults = results.map(order => {
            const products = order.products 
                ? order.products.split(',').map(p => {
                    const [name, image] = p.split('||');
                    return { name, image };
                })
                : [];
            return {
                order_id: order.order_id,
                status: order.status,
                total_amount: order.total_amount,
                created_date: order.created_date,
                products
            };
        });

        res.status(200).json({ error: false, data: formattedResults });
    });
});

