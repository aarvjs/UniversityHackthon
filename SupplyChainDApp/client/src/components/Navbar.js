import React from "react";

const Navbar = ({ account, onLoginClick, onConsumerClick, onLogout }) => {
    return (
        <nav className="navbar">
            <div className="logo">SupplyChainDApp</div>
            <div className="nav-links">
                <button onClick={onConsumerClick}>Consumer View</button>
                {account ? (
                    <>
                        <span className="account-badge">Prod: {account.slice(0, 6)}...</span>
                        <button onClick={onLogout}>Logout</button>
                    </>
                ) : (
                    <button onClick={onLoginClick}>Login</button>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
