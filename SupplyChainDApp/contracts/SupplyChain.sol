// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract SupplyChain {
    enum Role { None, Farmer, Distributor, Retailer }
    enum Status { Available, Sold }

    struct HistoryItem {
        address owner;
        uint256 price;
    }

    struct Product {
        uint256 id;
        string cropName;
        uint256 quantity;
        uint256 price;
        address farmer;
        address currentOwner;
        Status status;
        HistoryItem[] history;
    }

    struct User {
        Role role;
        string name;
        bool isRegistered;
    }

    mapping(address => User) public users;
    Product[] public products;
    uint256 public productCount;

    event UserRegistered(address indexed user, string name, Role role);
    event ProductAdded(uint256 indexed id, string cropName, uint256 quantity, uint256 price, address indexed farmer);
    event ProductPurchased(uint256 indexed id, address indexed newOwner, uint256 price);
    event PriceUpdated(uint256 indexed id, uint256 newPrice);

    modifier onlyRegistered() {
        require(users[msg.sender].isRegistered, "User not registered");
        _;
    }

    modifier onlyRole(Role _role) {
        require(users[msg.sender].role == _role, "Unauthorized role");
        _;
    }

    modifier onlyProductOwner(uint256 _id) {
        require(products[_id].currentOwner == msg.sender, "Not product owner");
        _;
    }

    function registerUser(string memory _name, uint8 _role) public {
        require(!users[msg.sender].isRegistered, "Already registered");
        require(_role >= 1 && _role <= 3, "Invalid role");

        users[msg.sender] = User(Role(_role), _name, true);
        emit UserRegistered(msg.sender, _name, Role(_role));
    }

    function addProduct(string memory _cropName, uint256 _quantity, uint256 _price) public onlyRole(Role.Farmer) {
        Product storage newProduct = products.push();
        newProduct.id = productCount;
        newProduct.cropName = _cropName;
        newProduct.quantity = _quantity;
        newProduct.price = _price;
        newProduct.farmer = msg.sender;
        newProduct.currentOwner = msg.sender;
        newProduct.status = Status.Available;
        
        newProduct.history.push(HistoryItem(msg.sender, _price));

        emit ProductAdded(productCount, _cropName, _quantity, _price, msg.sender);
        productCount++;
    }

    function getAllProducts() public view returns (
        uint256[] memory,
        string[] memory,
        uint256[] memory,
        uint256[] memory,
        address[] memory,
        address[] memory,
        Status[] memory
    ) {
        uint256[] memory ids = new uint256[](productCount);
        string[] memory names = new string[](productCount);
        uint256[] memory quantities = new uint256[](productCount);
        uint256[] memory prices = new uint256[](productCount);
        address[] memory farmers = new address[](productCount);
        address[] memory owners = new address[](productCount);
        Status[] memory statuses = new Status[](productCount);

        for (uint256 i = 0; i < productCount; i++) {
            Product storage p = products[i];
            ids[i] = p.id;
            names[i] = p.cropName;
            quantities[i] = p.quantity;
            prices[i] = p.price;
            farmers[i] = p.farmer;
            owners[i] = p.currentOwner;
            statuses[i] = p.status;
        }

        return (ids, names, quantities, prices, farmers, owners, statuses);
    }

    function buyProduct(uint256 _id) public payable onlyRegistered {
        Product storage p = products[_id];
        require(p.id == _id, "Product does not exist");
        require(p.currentOwner != msg.sender, "Already own this product");
        require(msg.value >= p.price, "Insufficient funds");

        address payable seller = payable(p.currentOwner);
        p.currentOwner = msg.sender;
        p.history.push(HistoryItem(msg.sender, p.price));
        
        // Simple transfer logic
        seller.transfer(msg.value);

        emit ProductPurchased(_id, msg.sender, p.price);
    }

    function updatePrice(uint256 _id, uint256 _newPrice) public onlyProductOwner(_id) {
        products[_id].price = _newPrice;
        emit PriceUpdated(_id, _newPrice);
    }

    function getProductHistory(uint256 _id) public view returns (address[] memory, uint256[] memory) {
        Product storage p = products[_id];
        uint256 length = p.history.length;
        address[] memory owners = new address[](length);
        uint256[] memory prices = new uint256[](length);

        for (uint256 i = 0; i < length; i++) {
            owners[i] = p.history[i].owner;
            prices[i] = p.history[i].price;
        }

        return (owners, prices);
    }
}
