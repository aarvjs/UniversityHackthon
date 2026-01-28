import React, { useState } from "react";

const Register = ({ account, contract, onRegister }) => {
    const [name, setName] = useState("");
    const [role, setRole] = useState("1"); // Default Farmer

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (contract) {
            await contract.methods.registerUser(name, role).send({ from: account, gas: 300000 });
            onRegister();
        }
    };

    return (
        <div className="page-container center">
            <h2>Register</h2>
            <p>Account: {account}</p>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                    <option value="1">Farmer</option>
                    <option value="2">Distributor</option>
                    <option value="3">Retailer</option>
                </select>
                <button type="submit">Register</button>
            </form>
        </div>
    );
};

export default Register;
