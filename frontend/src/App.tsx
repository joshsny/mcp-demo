import { useState } from "react";
import "./App.css";

interface Product {
    id: number;
    name: string;
    price: number;
    description: string;
    emoji: string;
    sku: string;
    category: string;
}

interface CartItem {
    product: Product;
    quantity: number;
}

function App() {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [showCart, setShowCart] = useState(false);

    const products: Product[] = [
        { id: 1, name: "Classic Hass", price: 2.99, description: "Creamy and delicious", emoji: "🥑", sku: "AVO-HASS-001", category: "fresh" },
        { id: 2, name: "Organic Fuerte", price: 3.49, description: "Smooth and buttery", emoji: "🥑", sku: "AVO-FUERTE-002", category: "organic" },
        { id: 3, name: "Premium Reed", price: 4.99, description: "Large and luxurious", emoji: "🥑", sku: "AVO-REED-003", category: "premium" },
        { id: 4, name: "Baby Avocados (6 pack)", price: 8.99, description: "Perfect for singles", emoji: "🥑", sku: "AVO-BABY-004", category: "fresh" },
        { id: 5, name: "Guacamole Kit", price: 12.99, description: "Avocados + spices", emoji: "🥑", sku: "KIT-GUAC-005", category: "kit" },
        { id: 6, name: "Avocado Toast Set", price: 15.99, description: "Everything you need", emoji: "🥑", sku: "KIT-TOAST-006", category: "kit" },
    ];

    const addToCart = (product: Product) => {
        const existingItem = cart.find(item => item.product.id === product.id);

        if (existingItem) {
            setCart(cart.map(item =>
                item.product.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            ));
        } else {
            setCart([...cart, { product, quantity: 1 }]);
        }
    };

    const removeFromCart = (productId: number) => {
        setCart(cart.filter(item => item.product.id !== productId));
    };

    const getTotalPrice = () => {
        return cart.reduce((total, item) => total + item.product.price * item.quantity, 0).toFixed(2);
    };

    const getTotalItems = () => {
        return cart.reduce((total, item) => total + item.quantity, 0);
    };

    return (
        <div className="app">
            <header className="header">
                <div className="header-content">
                    <h1>🥑 The Avocado Shop</h1>
                    <button className="cart-toggle" onClick={() => setShowCart(!showCart)}>
                        🛒 Cart ({getTotalItems()})
                    </button>
                </div>
            </header>

            <main className="main-content">
                <section className="hero">
                    <h2>Premium Avocados Delivered Fresh</h2>
                    <p>From farm to your table in 24 hours</p>
                </section>

                <section className="products">
                    <h3>Our Products</h3>
                    <div className="product-grid">
                        {products.map(product => (
                            <div key={product.id} className="product-card">
                                <div
                                    className="product-emoji"
                                    style={{
                                        filter: `hue-rotate(${product.id * 10}deg) saturate(${100 + product.id * 10}%)`,
                                        transform: `
                                            scale(${0.8 + product.id * 0.1})
                                            rotate(${product.id * 15}deg)
                                            scaleX(${product.id % 2 === 0 ? 1 : -1})
                                        `,
                                        fontSize: `${2.5 + product.id * 0.3}rem`
                                    }}
                                >
                                    {product.emoji}
                                </div>
                                <h4>{product.name}</h4>
                                <p className="product-description">{product.description}</p>
                                <p className="product-price">${product.price}</p>
                                <button
                                    className="add-to-cart-btn"
                                    onClick={() => addToCart(product)}
                                >
                                    Add to Basket
                                </button>
                            </div>
                        ))}
                    </div>
                </section>

                {showCart && (
                    <div className="cart-overlay" onClick={() => setShowCart(false)}>
                        <div className="cart" onClick={(e) => e.stopPropagation()}>
                            <h3>Shopping Basket</h3>
                            {cart.length === 0 ? (
                                <p>Your basket is empty</p>
                            ) : (
                                <>
                                    <div className="cart-items">
                                        {cart.map(item => (
                                            <div key={item.product.id} className="cart-item">
                                                <span>{item.product.emoji} {item.product.name}</span>
                                                <span>x{item.quantity}</span>
                                                <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                                                <button type="button" onClick={() => removeFromCart(item.product.id)}>
                                                    ❌
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="cart-total">
                                        <strong>Total: ${getTotalPrice()}</strong>
                                    </div>
                                    <button
                                        type="button"
                                        className="checkout-btn"
                                        onClick={() => {
                                            // Bug: Accessing undefined properties causes runtime error
                                            const orderData = {
                                                items: cart.map(item => ({
                                                    name: item.product.name,
                                                    price: item.product.price,
                                                    quantity: item.quantity,
                                                    // Bug: accessing non-existent property
                                                    sku: item.product.sku.toUpperCase(),
                                                    category: item.product.category.trim()
                                                })),
                                                total: getTotalPrice(),
                                                timestamp: new Date().toISOString()
                                            };

                                            console.log('Processing order:', orderData);
                                            alert('Order processed successfully!');
                                        }}
                                    >
                                        Proceed to Checkout
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </main>

            <footer className="footer">
                <p>© 2024 The Avocado Shop - Fresh. Organic. Delicious.</p>
            </footer>
        </div>
    );
}

export default App;