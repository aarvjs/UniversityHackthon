import React, { useState } from "react";

const ConsumerView = ({ contract }) => {
    const [productId, setProductId] = useState("");
    const [history, setHistory] = useState([]);
    const [owners, setOwners] = useState([]);

    const fetchHistory = async (e) => {
        e.preventDefault();
        if (contract) {
            try {
                const result = await contract.methods.getProductHistory(productId).call();
                setOwners(result[0]);
                setHistory(result[1]);
            } catch (err) {
                alert("Product not found");
            }
        }
    };

    return (
        <div className="page-container">
            <h2>Product Transparency Check</h2>
            <form onSubmit={fetchHistory}>
                <input
                    type="text"
                    placeholder="Enter Product ID"
                    value={productId}
                    onChange={e => setProductId(e.target.value)}
                />
                <button type="submit">Track</button>
            </form>
            {owners.length > 0 && (
                <div className="timeline">
                    <h3>Journey</h3>
                    <ul>
                        {owners.map((owner, idx) => (
                            <li key={idx}>
                                <strong>Step {idx + 1}:</strong> Owned by {owner.slice(0, 10)}...
                                at Price {history[idx]} Wei
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default ConsumerView;
