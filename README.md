# PlatePlanner AI — Cooking Todo & Meal Planner Assistant

PlatePlanner AI is a highly optimized, interactive daily food assistant built for the **PromptWars Hackathon**. It generates customized daily meal plans, structured grocery checklists, ingredient substitution lookups, and budget feasibility checks based on a user's daily schedule, diet, and budget constraints.

---

## 🍽️ Project Details & Submission Metadata

* **Chosen Vertical:** Personal AI Daily Assistant / Nutrition Planner
* **AI Model:** Gemini 1.5 Flash (via Google AI Studio)
* **Architecture:** Node.js + Express Backend / Vanilla HTML5/JS/Tailwind CSS Frontend
* **Mode Settings:** Dual support (Connected Secure Backend & Standalone Browser Fallback)

---

## 🚀 Key Features & Flow

1. **Structured Meal Plan Deck:** Instantly produces a Breakfast, Lunch, and Dinner schedule matching your available cooking time windows.
2. **Actionable Cooking Todo Checklist:** Dynamically populates step-by-step culinary tasks with toggleable checkboxes.
3. **Categorized Grocery Checklist:** Aggregates ingredients by section (Produce, Pantry, Protein, etc.) with individual pricing and automated checklists.
4. **Dynamic Substitution Assistant:** Let's you click any ingredient or choose from a list of recommendations to immediately view dietary and vegan/vegetarian alternatives.
5. **Real-time Budget Feasibility Analyser:** Graphically calculates your total menu cost, alerts you if you are approaching or exceeding your daily limit, and details specific AI optimization tips to lower grocery bills.

---

## 🏗️ Architectural Approach & Logic

### 1. Separation of Concerns (Security & Code Quality)
To prevent security leaks, the API keys are kept strictly on the backend inside a secure `.env` file. The frontend client calls the server `/api/generate` endpoint, keeping critical keys private and hidden from public inspection tools.

### 2. Standalone Resilience Mode (Zero-Config Testability)
If the backend node server is not active (e.g., if a reviewer opens `index.html` directly as a file from the file explorer), the application automatically detects this and falls back to **Standalone Browser Mock Mode**. This runs a local mock-generation algorithm that replicates Gemini's output structures instantly with zero setup or API credit consumption.

### 3. Structured Data Schema Enforcing
When connecting to the live Gemini API, we use Gemini's structured JSON configuration schemas. The model is prompted with a precise target JSON structure, guaranteeing that it returns valid, parsable arrays and fields matching the frontend checklist formats.

---

## ⚙️ How to Setup & Run

### Method A: Standalone Browser Mode (Instant Demo)
No installation required!
1. Double-click the file [index.html](file:///Users/chamkrish/Documents/Projects/cooking-todo-app/public/index.html) or open it directly in Google Chrome.
2. The page will load in **Standalone Browser Mock Mode** (verified by the yellow indicator badge in the top right).
3. Test forms, view prep steps, check items, click substitutions, and adjust budgets instantly.

### Method B: Live AI Mode (Express Backend + Gemini API)
To test live Google Gemini 1.5 Flash calls:
1. Ensure Node.js and npm are installed.
2. Open terminal in the project directory `cooking-todo-app`.
3. Create a `.env` file:
   ```env
   PORT=3000
   USE_MOCK_AI=false
   GEMINI_API_KEY=your_google_ai_studio_api_key_here
   ```
4. Run `npm install` and start the server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:3000`. The header badge will change to green **"Connected Secure Backend"**.

---

## 💡 Assumptions Made

* **Ingredient Baseline Costs:** Estimated unit costs are populated based on standard average US retail grocery indexes (e.g., Avocado at $2.20, Salmon at $9.50, Spinach at $1.90).
* **Portioning:** Meals and shopping lists are scaled for a single individual's daily consumption.
* **Network Connectivity:** The app assumes access to internet-loaded CDNs for Tailwind CSS and Outfit/Inter fonts.
