import React, { useState, useEffect } from "react";
import QRCode from "react-qr-code";

const RetailerDashboard = ({ account, contract }) => {
    const [availableProducts, setAvailableProducts] = useState([]);
    const [myProducts, setMyProducts] = useState([]);

    const loadProducts = async () => {
        const result = await contract.methods.getAllProducts().call();
        const { 0: ids, 1: names, 2: qtys, 3: prices, 5: owners } = result;

        let available = [];
        let owned = [];

        for (let i = 0; i < ids.length; i++) {
            const p = { id: ids[i], name: names[i], quantity: qtys[i], price: prices[i], owner: owners[i] };
            if (p.owner === account) {
                owned.push(p);
            } else {
                available.push(p);
            }
        }
        setAvailableProducts(available);
        setMyProducts(owned);
    };

    useEffect(() => {
        if (contract) loadProducts();
    }, [contract]);

    const buyProduct = async (id, price) => {
        try {
            await contract.methods.buyProduct(id).send({ from: account, value: price, gas: 300000 });
            loadProducts();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="dashboard">
            <h2>Retailer Dashboard</h2>
            <div className="card">
                <h3>Buy from Distributors</h3>
                <ul>
                    {availableProducts.map(p => (
                        <li key={p.id}>
                            ID:{p.id} {p.name} ({p.price} Wei)
                            <button onClick={() => buyProduct(p.id, p.price)}>Buy</button>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="card">
                <h3>In Store (QR Codes)</h3>
                <div className="qr-grid">
                    {myProducts.map(p => (
                        <div key={p.id} className="qr-item">
                            <p>{p.name} (ID: {p.id})</p>
                            <QRCode value={JSON.stringify({ id: p.id, name: p.name })} size={100} />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default RetailerDashboard;
