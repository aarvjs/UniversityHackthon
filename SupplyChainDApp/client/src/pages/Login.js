import React, { useState, useEffect } from "react";
import web3 from "../web3";

const Login = ({ onLogin }) => {
    const [accounts, setAccounts] = useState([]);
    const [selected, setSelected] = useState("");

    useEffect(() => {
        const fetchAccounts = async () => {
            const accts = await web3.eth.getAccounts();
            setAccounts(accts);
            if (accts.length > 0) setSelected(accts[0]);
        };
        fetchAccounts();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        onLogin(selected);
    };

    return (
        <div className="page-container center">
            <h2>Select Account</h2>
            <form onSubmit={handleSubmit}>
                <select value={selected} onChange={(e) => setSelected(e.target.value)}>
                    {accounts.map(acc => (
                        <option key={acc} value={acc}>{acc}</option>
                    ))}
                </select>
                <button type="submit">Login</button>
            </form>
        </div>
    );
};

export default Login;
