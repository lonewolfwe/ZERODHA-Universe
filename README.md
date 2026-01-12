🌌 Zerodha Universe: Portfolio Solar System
An interactive, 3D data visualization tool that transforms your investment portfolio into a celestial map. Each "planet" represents a holding, with its size, orbit, and characteristics determined by market data.

🚀 Live Demo
Check out the live application: zerodha-universe.vercel.app

✨ Features
Interactive 3D Environment: Built with Three.js and React Three Fiber for a smooth, high-performance space exploration experience.

Dynamic Scaling: Planet sizes and orbital distances are dynamically calculated based on stock weightage and performance.

Smooth Navigation: Use mouse or touch controls to zoom, rotate, and pan through your financial galaxy.

Themed UI: A clean, dark-mode interface inspired by the Zerodha Kite aesthetics.

Real-time Visualization: Visual cues to distinguish between different sectors or asset classes within the ecosystem.

🛠️ Tech Stack
Frontend: React.js

3D Engine: Three.js

React Wrapper: React Three Fiber (R3F)

Physics/Hooks: React Three Drei

Styling: Tailwind CSS

Deployment: Vercel

📦 Installation & Setup
If you want to run this project locally, follow these steps:

Clone the repository:

Bash

git clone https://github.com/YOUR_USERNAME/zerodha-universe.git
cd zerodha-universe
Install dependencies:

Bash

npm install
# or
yarn install
Run the development server:

Bash

npm run dev
# or
yarn dev
Open in Browser: Navigate to http://localhost:3000 to see your universe.

🛰️ How it Works
The Sun: Represents the core portfolio value or the primary index (e.g., Nifty 50).

Planets: Individual stocks or mutual funds.

Orbits: The distance from the center can represent volatility or the age of the holding in your portfolio.

Size: Larger planets indicate a higher percentage of allocation in the total portfolio.

🛠️ Configuration
To customize the stocks displayed, navigate to the data configuration file (usually src/data/portfolio.js or similar) and update the JSON object:

JavaScript

{
  "ticker": "RELIANCE",
  "weight": 15.5,
  "color": "#00539C",
  "distance": 50
}
🤝 Contributing
Contributions are welcome! If you have ideas for new features (like gravitational pull based on market beta or rings for dividend-paying stocks), feel free to fork the repo and submit a PR.

Fork the Project

Create your Feature Branch (git checkout -b feature/AmazingFeature)

Commit your Changes (git commit -m 'Add some AmazingFeature')

Push to the Branch (git push origin feature/AmazingFeature)

Open a Pull Request
