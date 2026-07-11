const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenAI } = require('@google/generative-ai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const USE_MOCK_AI = process.env.USE_MOCK_AI !== 'false'; // Default to true if not explicitly set to false

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Mock Data Generator
function generateMockMealPlan(routine, diet, budgetLimit) {
  const budget = parseFloat(budgetLimit) || 1000;
  
  // Custom response based on input parameters for high alignment
  const dietLabel = diet ? diet.toUpperCase() : "STANDARD";
  const routineLabel = routine ? routine.toLowerCase() : "standard";

  let breakfastName = "Fluffy Scrambled Eggs with Avocado";
  let lunchName = "Quinoa & Roasted Veggie Bowl";
  let dinnerName = "Pan-Seared Salmon with Garlic Spinach";
  let estimatedCost = Math.round(budget * 0.75);

  if (diet.toLowerCase().includes('vegan') || diet.toLowerCase().includes('vegetarian')) {
    breakfastName = "Tofu Scramble with Spinach & Cherry Tomatoes";
    dinnerName = "Lentil & Sweet Potato Coconut Curry";
  }
  
  if (routine.toLowerCase().includes('busy') || routine.toLowerCase().includes('quick')) {
    breakfastName = "Overnight Chia Seed Pudding with Berries";
    lunchName = "Hummus, Veggie & Chickpea Wrap";
  }

  return {
    success: true,
    mealPlan: {
      breakfast: {
        name: breakfastName,
        prepTime: "10 mins",
        ingredients: ["Eggs or Tofu", "Avocado", "Olive Oil", "Salt & Pepper"],
        instructions: "1. Prep ingredients.\n2. Heat olive oil in a pan.\n3. Scramble/pan-sear with seasonings.\n4. Serve hot with sliced avocado."
      },
      lunch: {
        name: lunchName,
        prepTime: "15 mins",
        ingredients: ["Quinoa or Wrap", "Hummus", "Mixed Greens", "Bell Peppers", "Cucumber"],
        instructions: "1. Assemble wrap or layer ingredients in a bowl.\n2. Add dressing/hummus.\n3. Toss and enjoy cold or warm."
      },
      dinner: {
        name: dinnerName,
        prepTime: "25 mins",
        ingredients: ["Salmon or Lentils", "Garlic", "Fresh Spinach", "Lemon", "Olive Oil"],
        instructions: "1. Season the main protein/lentils.\n2. Sear in pan for 5-6 mins per side.\n3. Sauté garlic and spinach separately.\n4. Serve together with a squeeze of fresh lemon."
      }
    },
    groceryList: [
      { item: "Avocado", category: "Produce", estimatedPrice: 120 },
      { item: "Fresh Spinach", category: "Produce", estimatedPrice: 40 },
      { item: "Lemon", category: "Produce", estimatedPrice: 15 },
      { item: "Mixed Greens", category: "Produce", estimatedPrice: 80 },
      { item: "Main Protein (Eggs/Tofu/Salmon/Lentils)", category: "Protein", estimatedPrice: 350 },
      { item: "Quinoa or Wraps", category: "Pantry", estimatedPrice: 150 },
      { item: "Hummus", category: "Deli", estimatedPrice: 120 },
      { item: "Olive Oil & Spices", category: "Pantry", estimatedPrice: 50 }
    ],
    substitutions: {
      "Salmon": "Tofu, Tempeh, or Chickpeas",
      "Eggs": "Silken Tofu or Chickpea Flour scramble",
      "Quinoa": "Brown Rice or Cauliflower Rice",
      "Hummus": "Mashed Avocado or Tahini Spread"
    },
    budgetFeasibility: {
      estimatedTotal: estimatedCost,
      budgetLimit: budget,
      isFeasible: estimatedCost <= budget,
      savingTips: [
        "Purchase grains like quinoa or oats in local bulk markets to lower unit cost.",
        "Substitute local market greens instead of premium packaged spinach to save up to 40%.",
        "Meal prep the grains on Sunday to save cooking gas and daily preparation time."
      ]
    }
  };
}

// API Generate Endpoint
app.post('/api/generate', async (req, res) => {
  const { routine, diet, budgetLimit } = req.body;

  if (USE_MOCK_AI) {
    console.log(`[MOCK MODE] Generating meal plan for routine: "${routine}", diet: "${diet}", budget: ₹${budgetLimit}`);
    // Simulate minor delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return res.json(generateMockMealPlan(routine, diet, budgetLimit));
  }

  // Live Mode using Gemini API
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ 
        success: false, 
        error: "GEMINI_API_KEY is not configured on the server. Please set it in your .env file or enable MOCK mode." 
      });
    }

    // Initialize Gemini Client
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      You are an expert daily nutritionist and meal planner.
      Generate a daily meal plan, grocery list, substitutions, and budget feasibility breakdown based on:
      - Daily Routine/Schedule: "${routine}"
      - Diet Preference: "${diet}"
      - Total Daily Budget Limit: ₹${budgetLimit} (in INR / Indian Rupees)

      The output MUST be a valid JSON object matching the following structure:
      {
        "mealPlan": {
          "breakfast": { "name": "string", "prepTime": "string", "ingredients": ["string"], "instructions": "string" },
          "lunch": { "name": "string", "prepTime": "string", "ingredients": ["string"], "instructions": "string" },
          "dinner": { "name": "string", "prepTime": "string", "ingredients": ["string"], "instructions": "string" }
        },
        "groceryList": [
          { "item": "string", "category": "string", "estimatedPrice": number }
        ],
        "substitutions": {
          "ingredient_name": "list of alternatives"
        },
        "budgetFeasibility": {
          "estimatedTotal": number,
          "budgetLimit": number,
          "isFeasible": boolean,
          "savingTips": ["string"]
        }
      }
    `;

    const model = 'gemini-1.5-flash';
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const responseText = response.text;
    const data = JSON.parse(responseText);
    res.json({ success: true, ...data });

  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Mock AI Mode is: ${USE_MOCK_AI ? "ENABLED" : "DISABLED (Gemini API Live)"}`);
});
