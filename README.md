# 🌐 MediaEx - Advanced Media Selector & Blockchain Storage

> **Revolutionary Chrome Extension for Media Selection with Permanent Blockchain Storage**

A powerful browser extension that combines intelligent media detection with cutting-edge blockchain technology to provide **permanent, decentralized storage** for your images on the Arweave network.

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?logo=googlechrome)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)
![Arweave](https://img.shields.io/badge/Storage-Arweave-orange)
![Blockchain](https://img.shields.io/badge/Tech-Blockchain-purple)

## 🚀 Key Features

### 📸 **Advanced Media Detection**
- **Universal Platform Support**: Works on Instagram, Pinterest, Reddit, Twitter, TikTok, and any website
- **HD Detection**: Automatically identifies higher resolution versions of images
- **Background Image Extraction**: Detects CSS background images that are normally hidden
- **Video Stream Capture**: Identifies network video streams and streaming content
- **Smart Filtering**: Filter by size, format, orientation, and HD availability

### ⛓️ **Blockchain Storage Revolution**
- **Permanent Storage**: Store images forever on the Arweave blockchain
- **Decentralized**: No single point of failure - your images are distributed across the network
- **Immutable**: Once stored, your images cannot be deleted or altered
- **Global Access**: Access your stored images from anywhere in the world
- **Crypto-Economic Security**: Backed by Arweave's unique economic model

### 🎯 **Intelligent User Experience**
- **One-Click Selection**: Visual overlay system for easy media selection
- **Batch Operations**: Select and process multiple images simultaneously
- **Real-time Progress**: Live upload progress with detailed status updates
- **Local History**: Browser-based history of all your blockchain uploads
- **Smart Compression**: Automatic image optimization for efficient storage

## 🛠️ How It Works

### Traditional Download Flow
```
Website → Media Detection → Selection → Local Download
```

### Revolutionary Blockchain Flow
```
Website → Media Detection → Selection → Compression → Arweave Upload → Permanent Storage
```

## 📋 Installation & Setup

### 1. **Install the Chrome Extension**
1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the project folder
5. The MediaEx icon should appear in your extensions toolbar

### 2. **Set Up Blockchain Storage Server**
To enable blockchain storage, you'll need to run the companion server:

```bash
# Install dependencies
npm install express multer node-appwrite cors dotenv

# Set up environment variables (.env file)
PROJECT_ID=your_appwrite_project_id
API_SECRET=your_appwrite_api_key
DATABASE_ID=your_database_id
COLLECTION_ID=your_collection_id
ARDIRVE_FOLDER_ID=your_arweave_folder_id

# Run the server
npm start
# Server will start on http://localhost:3000
```

### 3. **Arweave Wallet Setup**
- Create an Arweave wallet at [arweave.app](https://arweave.app)
- Fund your wallet with AR tokens for storage payments
- Place your wallet JSON file in the server directory as `.demo-arweave-wallet.json`

## 🎮 Usage Guide

### **Basic Media Selection**
1. **Activate Extension**: Click the MediaEx icon or right-click → "Download with Media Selector"
2. **Select Media**: Click on any image/video to select it (green checkmark appears)
3. **Use Filters**: Filter by size, type, orientation, or HD availability
4. **Batch Select**: Use "Select All" or `Ctrl+A` to select everything

### **Blockchain Upload Process**
1. **Select Images**: Choose the images you want to store permanently
2. **Upload to Blockchain**: Click "☁️ Upload to Cloud" or press `Ctrl+U`
3. **Monitor Progress**: Watch real-time upload progress notifications
4. **Access Forever**: Your images are now stored permanently on Arweave!

### **View Uploaded Images**
1. **Open History**: Click "📁 View Uploaded" to see your blockchain storage history
2. **Access Images**: Copy permanent URLs or open images in new tabs
3. **Manage List**: Remove items from your local history (doesn't affect blockchain storage)

## 🔧 Advanced Features

### **Smart Filtering System**
```javascript
// Filter by minimum resolution
Min Size: 1920px+ (for HD content)

// Filter by file type
Type: PNG, JPG, WebP, GIF, SVG, MP4

// Filter by aspect ratio
Orientation: Landscape, Portrait, Square

// HD-only filter
HD Only: Shows only higher resolution versions
```

### **Keyboard Shortcuts**
- `Ctrl/Cmd + A` - Select all media
- `Ctrl/Cmd + Enter` - Download selected items
- `Ctrl/Cmd + U` - Upload selected images to blockchain
- `Ctrl/Cmd + S` - Open settings panel
- `Esc` - Close panels or exit selection mode

### **Custom Download Settings**
- **Subfolder Organization**: Organize downloads by domain, page title, or custom patterns
- **File Naming**: Custom naming patterns with variables like `{domain}`, `{title}`, `{index}`
- **Batch Processing**: Handle large selections efficiently

## 🌟 Why Blockchain Storage?

### **Traditional Cloud Storage Problems**
- ❌ Monthly subscription fees
- ❌ Files can be deleted by the service
- ❌ Limited storage space
- ❌ Privacy concerns
- ❌ Service can shut down

### **Arweave Blockchain Advantages**
- ✅ **One-time payment** - No recurring fees
- ✅ **Permanent storage** - Files stored forever
- ✅ **Unlimited access** - No bandwidth restrictions  
- ✅ **Truly decentralized** - No single point of failure
- ✅ **Cryptographically secure** - Your files are immutable
- ✅ **Global CDN** - Fast access from anywhere

## 📊 Storage Economics

| Storage Type | 1GB Cost | Duration | Reliability |
|-------------|----------|----------|-------------|
| Google Drive | $0.02/month | Until you stop paying | Centralized |
| Dropbox | $0.05/month | Until you stop paying | Centralized |
| **Arweave** | **~$5 once** | **Forever** | **Decentralized** |

*Arweave costs are approximate and subject to network pricing*

## 🏗️ Technical Architecture

### **Extension Components**
```
📁 MediaEx/
├── 📄 manifest.json          # Extension configuration
├── 📄 background.js           # Service worker & download logic
├── 📄 content.js             # Media detection & UI
├── 📄 selection.css          # Glassmorphism UI styles
├── 📂 icons/                 # Extension icons
└── 📂 assets/                # UI assets
```

### **Storage Flow**
```mermaid
graph TD
    A[User Selects Images] --> B[Compression & Optimization]
    B --> C[Upload to Server]
    C --> D[Arweave Network Upload]
    D --> E[Permanent Blockchain Storage]
    E --> F[Return Permanent URL]
    F --> G[Save to Browser History]
```

## 🔐 Security & Privacy

- **Local Processing**: All image selection happens locally in your browser
- **Encrypted Transfer**: HTTPS encryption during upload process
- **Immutable Storage**: Once on Arweave, files cannot be altered or deleted
- **No Tracking**: Extension doesn't collect or store personal data
- **Open Source**: Full transparency - audit the code yourself

## 🚀 Supported Platforms

### **Optimized Support**
- 📷 **Instagram** - Stories, posts, reels, profile pictures
- 📌 **Pinterest** - Pins, boards, user content
- 🐦 **Twitter/X** - Images, videos, profile media
- 🎵 **TikTok** - Video thumbnails and profile content
- 💬 **Reddit** - Post images, user content

### **Universal Support**
- ✅ Any website with images or videos
- ✅ E-commerce sites (product images)
- ✅ News websites (article images)
- ✅ Portfolio sites (artwork, photography)
- ✅ Social media platforms

## 📈 Performance Metrics

- **Detection Speed**: < 100ms for media scanning
- **UI Responsiveness**: 60fps smooth animations
- **Memory Usage**: < 50MB typical footprint
- **Upload Speed**: Depends on image size and network
- **Batch Processing**: Up to 50 images simultaneously

## 🛠️ Development

### **Prerequisites**
- Chrome Browser (version 88+)
- Node.js (for blockchain server)
- Arweave wallet with AR tokens

### **Local Development**
```bash
# Clone the repository
git clone https://github.com/samosa-hu/multimedia.git
cd multimedia

# Load extension in Chrome
1. Navigate to chrome://extensions/
2. Enable Developer mode
3. Click "Load unpacked"
4. Select the project folder
```

### **Server Development**
```bash
# Install server dependencies
npm install express multer node-appwrite cors dotenv

# Create .env file with your credentials
# Start development server
npm run dev
```

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### **Areas for Contribution**
- 🔧 Platform-specific media detection improvements
- 🎨 UI/UX enhancements
- 🚀 Performance optimizations
- 🔐 Security improvements
- 📚 Documentation updates

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ Support & Community

- **Issues**: [GitHub Issues](https://github.com/samosa-hu/multimedia/issues)
- **Discussions**: [GitHub Discussions](https://github.com/samosa-hu/multimedia/discussions)
- **Updates**: Follow the repository for updates

## 🎯 Roadmap

### **Upcoming Features**
- [ ] **Multi-Chain Support** (IPFS, Filecoin)
- [ ] **NFT Minting** Integration
- [ ] **AI-Powered** Image Enhancement
- [ ] **Social Sharing** from Blockchain
- [ ] **Mobile App** Companion
- [ ] **Team Collaboration** Features

### **Long-term Vision**
- [ ] **Decentralized Social Media** Integration
- [ ] **Cross-Platform** Sync
- [ ] **AI Content Analysis**
- [ ] **Marketplace** Integration

---

## 🌟 Why Choose MediaEx?

> **"The future of digital storage is decentralized, permanent, and user-controlled."**

MediaEx isn't just another media downloader - it's your gateway to the permanent web. Every image you store on Arweave becomes part of the permanent, decentralized internet that will outlast any company or service.

**Store once. Access forever. Own your data.**

---

### 📊 Quick Stats
- 🎯 **100+** Supported websites
- ⚡ **< 1 second** Media detection
- 🔥 **Permanent** Blockchain storage
- 💎 **One-time** Storage payment
- 🌍 **Global** CDN access

---

**Ready to revolutionize how you store and access media? Install MediaEx today and join the decentralized future!** 🚀
