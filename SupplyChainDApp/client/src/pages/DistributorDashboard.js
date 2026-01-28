import React, { useState, useEffect } from "react";

const DistributorDashboard = ({ account, contract }) => {
    const [availableProducts, setAvailableProducts] = useState([]);
    const [myProducts, setMyProducts] = useState([]);

    const loadProducts = async () => {
        const result = await contract.methods.getAllProducts().call();
        const { 0: ids, 1: names, 2: qtys, 3: prices, 5: owners, 6: statuses } = result;

        let available = [];
        let owned = [];

        for (let i = 0; i < ids.length; i++) {
            const p = { id: ids[i], name: names[i], quantity: qtys[i], price: prices[i], owner: owners[i], status: statuses[i] };
            if (p.owner === account) {
                owned.push(p);
            } else if (p.status !== "1") { // If not Sold (Status logic depending on workflow, here simply showing all)
                // Actually Distributor buys from Farmer. Farmer is role 1. 
                // We show all products not owned by self for buying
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

    const updatePrice = async (id, newPrice) => {
        await contract.methods.updatePrice(id, newPrice).send({ from: account, gas: 300000 });
        loadProducts();
    };

    return (
        <div className="dashboard">
            <h2>Distributor Dashboard</h2>
            <div className="card">
                <h3>Marketplace</h3>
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
                <h3>My Inventory</h3>
                <ul>
                    {myProducts.map(p => (
                        <li key={p.id}>
                            ID:{p.id} {p.name} - Current Price: {p.price} Wei
                            <input
                                type="number"
                                placeholder="New Price"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') updatePrice(p.id, e.target.value)
                                }}
                            />
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default DistributorDashboard;
