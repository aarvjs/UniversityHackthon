import React, { useState, useEffect } from "react";
import web3 from "./web3";
import SupplyChainContract from "./contracts/SupplyChain.json";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import FarmerDashboard from "./pages/FarmerDashboard";
import DistributorDashboard from "./pages/DistributorDashboard";
import RetailerDashboard from "./pages/RetailerDashboard";
import ConsumerView from "./pages/ConsumerView";
import "./styles/main.css";

const App = () => {
    const [account, setAccount] = useState("");
    const [contract, setContract] = useState(null);
    const [userRole, setUserRole] = useState(0);
    const [currentPage, setCurrentPage] = useState("home");

    useEffect(() => {
        const init = async () => {
            try {
                // Get network provider and web3 instance.
                const networkId = await web3.eth.net.getId();
                const deployedNetwork = SupplyChainContract.networks[networkId];
                if (deployedNetwork) {
                    const instance = new web3.eth.Contract(
                        SupplyChainContract.abi,
                        deployedNetwork && deployedNetwork.address,
                    );
                    setContract(instance);
                } else {
                    console.error("Smart contract not deployed to detected network.");
                }

            } catch (error) {
                console.error("Failed to load web3, accounts, or contract.", error);
            }
        };
        init();
    }, []);

    const handleLogin = async (selectedAccount) => {
        setAccount(selectedAccount);
        if (contract) {
            try {
                const user = await contract.methods.users(selectedAccount).call();
                if (user.isRegistered) {
                    setUserRole(parseInt(user.role));
                    // 1=Farmer, 2=Distributor, 3=Retailer
                    if (user.role === "1") setCurrentPage("farmer");
                    else if (user.role === "2") setCurrentPage("distributor");
                    else if (user.role === "3") setCurrentPage("retailer");
                } else {
                    setCurrentPage("register");
                }
            } catch (e) {
                console.error("Error fetching user data", e);
                // Fallback to register if user mapping fails (or handle not registered gracefully)
                setCurrentPage("register");
            }
        }
    };

    const handleLogout = () => {
        setAccount("");
        setUserRole(0);
        setCurrentPage("home");
    };

    const renderPage = () => {
        switch (currentPage) {
            case "home": return <Home />;
            case "login": return <Login onLogin={handleLogin} />;
            case "register": return <Register account={account} contract={contract} onRegister={() => handleLogin(account)} />;
            case "farmer": return <FarmerDashboard account={account} contract={contract} />;
            case "distributor": return <DistributorDashboard account={account} contract={contract} />;
            case "retailer": return <RetailerDashboard account={account} contract={contract} />;
            case "consumer": return <ConsumerView contract={contract} />;
            default: return <Home />;
        }
    };

    return (
        <div className="app-container">
            <Navbar
                account={account}
                onLoginClick={() => setCurrentPage("login")}
                onConsumerClick={() => setCurrentPage("consumer")}
                onLogout={handleLogout}
            />
            <div className="content">
                {renderPage()}
            </div>
            <Footer />
        </div>
    );
};

export default App;
