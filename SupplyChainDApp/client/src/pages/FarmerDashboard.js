import React, { useState, useEffect } from "react";

const FarmerDashboard = ({ account, contract }) => {
    const [cropName, setCropName] = useState("");
    const [quantity, setQuantity] = useState("");
    const [price, setPrice] = useState("");
    const [products, setProducts] = useState([]);

    const fetchProducts = async () => {
        // In real app, filter for farmer's products only if needed, or show all
        const result = await contract.methods.getAllProducts().call();
        // Decode result arrays
        const ids = result[0];
        const names = result[1];
        const qtys = result[2];
        const prices = result[3];
        const farmers = result[4];

        let myProducts = [];
        for (let i = 0; i < ids.length; i++) {
            if (farmers[i] === account) {
                myProducts.push({
                    id: ids[i],
                    name: names[i],
                    quantity: qtys[i],
                    price: prices[i]
                });
            }
        }
        setProducts(myProducts);
    };

    useEffect(() => {
        if (contract) fetchProducts();
    }, [contract, account]);

    const handleAddProduct = async (e) => {
        e.preventDefault();
        await contract.methods.addProduct(cropName, quantity, price).send({ from: account, gas: 300000 });
        setCropName("");
        setQuantity("");
        setPrice("");
        fetchProducts();
    };

    return (
        <div className="dashboard">
            <h2>Farmer Dashboard</h2>
            <div className="card">
                <h3>Add Product</h3>
                <form onSubmit={handleAddProduct}>
                    <input type="text" placeholder="Crop Name" value={cropName} onChange={e => setCropName(e.target.value)} required />
                    <input type="number" placeholder="Quantity" value={quantity} onChange={e => setQuantity(e.target.value)} required />
                    <input type="number" placeholder="Price (Wei)" value={price} onChange={e => setPrice(e.target.value)} required />
                    <button type="submit">Add Product</button>
                </form>
            </div>
            <div className="card">
                <h3>My Products</h3>
                <ul>
                    {products.map(p => (
                        <li key={p.id}>ID:{p.id} | {p.name} | Qty:{p.quantity} | {p.price} Wei</li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default FarmerDashboard;
