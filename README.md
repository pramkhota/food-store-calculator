# 🛒 Food Store POS System

Welcome to the Food Store POS System! This is a modern, full-stack Point of Sale application built to handle complex promotional logic (Double-Dipping prevention, On-Top calculations) and dynamic VAT configurations.

## 🚀 Tech Stack
- **Frontend:** React + Vite, TypeScript, TailwindCSS v3
- **Backend:** Node.js, Express, TypeScript, Strategy Pattern for Discount Engine
- **Database:** SQLite + Prisma ORM
- **Testing:** Jest + ts-jest

---

## 🏗️ Step-by-Step Project Setup (From Scratch)

If you are starting with an empty folder and only have Node.js installed, follow these exact steps to build the foundation of the project.

### 1. Frontend Setup (Vite + React + Tailwind)

Open your terminal and run the following commands to create the frontend application:

```bash
npx -y create-vite@latest frontend --template react-ts
cd frontend

npm install --legacy-peer-deps
npm install -D tailwindcss@3 postcss autoprefixer --legacy-peer-deps
npx tailwindcss init -p
```

**Configure TailwindCSS:**
Open `frontend/tailwind.config.js` and replace its contents with:
```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: { extend: {} },
  plugins: [],
}
```

**Reset Global Styles:**
Open `frontend/src/index.css`, delete everything inside, and replace it with:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

*(You can now test the frontend by running `npm run dev` inside the `frontend` folder).*

### 2. Backend Setup (Express + TypeScript)

Open a new terminal window at the root of your project (outside the `frontend` folder) and run:

```bash
mkdir backend && cd backend
npm init -y
npm install express cors
npm install -D typescript ts-node @types/express @types/cors
npx tsc --init
```

**Configure TypeScript:**
Open `backend/tsconfig.json` and ensure the following options are uncommented/set:
```json
{
  "compilerOptions": {
    "target": "es2016",
    "module": "commonjs",
    "rootDir": "./src",
    "outDir": "./dist",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "skipLibCheck": true
  }
}
```

### 3. Database Setup (Prisma + SQLite)

Inside the `backend` directory, install and initialize Prisma:

```bash
npm install prisma --save-dev
npm install @prisma/client
npx prisma init --datasource-provider sqlite
```

This will generate a `prisma/schema.prisma` file. Once you define your models in that file (see the Schema section below), you can push the schema to create the SQLite database:
```bash
npx prisma db push
```

### 4. Testing Setup (Jest)

To ensure the financial calculations are flawless, we set up Jest inside the `backend` directory:

```bash
npm install -D jest ts-jest @types/jest
npx ts-jest config:init
```

Update the `package.json` inside the `backend` directory to include these scripts:
```json
"scripts": {
  "start": "ts-node src/server.ts",
  "dev": "ts-node src/server.ts",
  "test": "jest"
}
```

---

## 🏗️ Architecture & Data Flow

The system is designed with a clear Separation of Concerns:
1. **Products & Campaigns (JSON):** Easily managed via configuration files.
2. **Order History (Database):** Order and receipt history are persisted using Prisma + SQLite.
3. **Core Logic (Memory):** Uses the Strategy Pattern to compute discounts dynamically without coupling to the database.

### System Flow
![alt text](image-1.png)

---

## 🗄️ Database Schema (ER Diagram)

The application stores order history using Prisma. Indexes are created for query optimization.

![alt text](image.png)

---

## 📂 Configuration (JSON Driven)

You can control the products, promotional campaigns, and VAT settings entirely via JSON without touching the core code!

Open `backend/src/config/store.config.json` to modify:
- **`store_settings`:** Toggle `enable_vat` (true/false) and set `vat_percentage` (e.g., 7).
- **`campaigns`:** Set `"allow_ontop": false` to prevent a campaign from stacking with other item-level discounts (Double Dipping Prevention). The engine automatically sorts campaigns by highest discount percentage to ensure customers get the best deal.
- **`products`:** Add new products. Leave `"tags": []` empty for items that shouldn't participate in bundle promotions (e.g., Mineral Water).
