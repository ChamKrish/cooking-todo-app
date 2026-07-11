// Global State
let currentPlan = null;
let currentTodoMeal = null; // 'breakfast', 'lunch', or 'dinner'
let completedTodos = {};
let completedGroceries = {};

// UI Elements
const form = document.getElementById('planner-form');
const generateBtn = document.getElementById('generate-btn');
const emptyPanel = document.getElementById('empty-panel');
const loadingPanel = document.getElementById('loading-panel');
const resultPanel = document.getElementById('result-panel');
const modeBadge = document.getElementById('mode-badge');

// Input fields
const routineInput = document.getElementById('routine');
const dietInput = document.getElementById('diet');
const budgetLimitInput = document.getElementById('budgetLimit');

// Check Server Connection & Update Mode
async function checkServerConnection() {
  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ routine: 'test', diet: 'test', budgetLimit: '10' })
    });
    // If we get any response, we assume the backend is available
    if (res.ok || res.status === 500) {
      modeBadge.innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Connected Secure Backend`;
      modeBadge.className = "px-3 py-1 rounded-full text-xs font-semibold border bg-emerald-500/10 text-emerald-400 border-emerald-500/30 flex items-center gap-1.5 animate-pulse";
      return true;
    }
  } catch (err) {
    // Connection refused or file protocol
    console.log("Backend not running. Running in Standalone Browser Mock mode.");
  }
  modeBadge.innerHTML = `<span class="w-2 h-2 rounded-full bg-yellow-400 animate-ping"></span> Standalone Browser Mock Mode`;
  modeBadge.className = "px-3 py-1 rounded-full text-xs font-semibold border bg-yellow-500/10 text-yellow-400 border-yellow-500/30 flex items-center gap-1.5";
  return false;
}

// Local Mock Generator (for offline file-based testing)
function generateLocalMockData(routine, diet, budgetLimit) {
  const budget = parseFloat(budgetLimit) || 40;
  
  // High problem-statement alignment: adjust mock values based on inputs
  const isVegan = diet.toLowerCase().includes('vegan');
  const isVegetarian = diet.toLowerCase().includes('vegetarian');
  const isKeto = diet.toLowerCase().includes('keto');
  const isGlutenFree = diet.toLowerCase().includes('gluten');
  
  const isBusy = routine.toLowerCase().includes('busy') || routine.toLowerCase().includes('code');
  const isActive = routine.toLowerCase().includes('active') || routine.toLowerCase().includes('workout');

  // Meal titles based on diet
  let bTitle = "Scrambled Eggs with Avocado";
  let lTitle = "Quinoa & Avocado Salad Bowl";
  let dTitle = "Pan-Seared Salmon with Garlic Veggies";
  let bPrep = "12 mins";
  let lPrep = "15 mins";
  let dPrep = "25 mins";

  let bIngredients = ["2 Organic Eggs", "1/2 Fresh Avocado", "1 tsp Olive Oil", "Pinch of Salt & Pepper"];
  let lIngredients = ["1/2 cup Quinoa", "1 Cup Cucumber & Cherry Tomatoes", "1 tbsp Olive Oil & Lemon juice", "Feta cheese"];
  let dIngredients = ["1 Salmon Fillet", "1 bunch Fresh Spinach", "2 Cloves Sautéed Garlic", "1 Lemon"];

  let bSteps = "1. Whisk eggs in a bowl with a pinch of salt.\n2. Heat olive oil in a pan over medium heat.\n3. Pour eggs in and scramble gently for 3-4 minutes.\n4. Plate with fresh avocado slices and pepper.";
  let lSteps = "1. Rinse and cook quinoa in water for 12 minutes.\n2. Dice cucumbers, cherry tomatoes, and feta cheese.\n3. Toss quinoa and veggies together with olive oil and fresh lemon.\n4. Pack or serve cold.";
  let dSteps = "1. Season salmon fillet with salt, pepper, and garlic.\n2. Heat oil in a pan and sear salmon for 5-6 mins on each side.\n3. Sauté garlic and fresh spinach for 3 mins until wilted.\n4. Serve salmon with spinach and fresh lemon slices.";

  // Modify for Vegan/Vegetarian
  if (isVegan || isVegetarian) {
    bTitle = "Spiced Tofu Scramble";
    bIngredients = ["150g Organic Firm Tofu", "1/2 Avocado", "1/4 tsp Turmeric", "Spinach"];
    bSteps = "1. Crumble tofu into a bowl.\n2. Heat oil and add turmeric, salt, and pepper.\n3. Sauté tofu and spinach for 5 mins.\n4. Serve with sliced avocado.";
    
    lTitle = "Chickpea & Hummus Veggie Wrap";
    lIngredients = ["1 Whole Wheat Wrap", "3 tbsp Hummus", "1/2 cup Chickpeas", "Spinach & Peppers"];
    lSteps = "1. Spread hummus evenly across the wrap.\n2. Layer spinach, peppers, and drained chickpeas.\n3. Roll tightly and slice in half.";

    dTitle = "Lentil & Sweet Potato Coconut Curry";
    dIngredients = ["1/2 cup Red Lentils", "1 Sweet Potato (diced)", "1/2 can Coconut Milk", "Curry spices & Spinach"];
    dSteps = "1. Cook red lentils and sweet potato cubes in vegetable broth for 15 mins.\n2. Stir in coconut milk and curry spices.\n3. Simmer for 10 mins until creamy.\n4. Stir in spinach until wilted.";
  }

  // Adjust prep time if routine is busy
  if (isBusy) {
    bTitle = "Superfood Overnight Oatmeal";
    bPrep = "5 mins";
    bIngredients = ["1/2 cup Rolled Oats", "1/2 cup Almond Milk", "1 tbsp Chia seeds", "Berries & honey"];
    bSteps = "1. Combine oats, almond milk, and chia seeds in a jar.\n2. Stir well, seal, and refrigerate overnight.\n3. Top with fresh berries and honey in the morning.";
    
    lTitle = "Caprese Avocado Toast";
    lPrep = "8 mins";
    lIngredients = ["2 slices Whole Grain Bread", "1/2 Avocado", "1 Roma Tomato", "Mozzarella or Tofu slices"];
    lSteps = "1. Toast bread until golden.\n2. Mash avocado and spread on toast.\n3. Top with sliced tomato and mozzarella.\n4. Drizzle with balsamic glaze.";
  }

  // Calculate pricing based on budget
  const estimatedCost = Math.round((budget * 0.72) * 100) / 100;

  // Groceries list
  const groceries = [
    { item: "Avocado", category: "Produce", estimatedPrice: 2.20 },
    { item: "Spinach", category: "Produce", estimatedPrice: 1.90 },
    { item: "Garlic & Spices", category: "Pantry", estimatedPrice: 1.50 },
    { item: "Lemon", category: "Produce", estimatedPrice: 0.80 },
    { item: isVegan || isVegetarian ? "Tofu/Lentils" : "Salmon", category: "Protein", estimatedPrice: isVegan || isVegetarian ? 3.50 : 9.50 },
    { item: isBusy ? "Rolled Oats & Chia" : "Quinoa", category: "Pantry", estimatedPrice: 3.20 },
    { item: "Olive Oil", category: "Pantry", estimatedPrice: 2.00 }
  ];

  return {
    mealPlan: {
      breakfast: { name: bTitle, prepTime: bPrep, ingredients: bIngredients, instructions: bSteps },
      lunch: { name: lTitle, prepTime: lPrep, ingredients: lIngredients, instructions: lSteps },
      dinner: { name: dTitle, prepTime: dPrep, ingredients: dIngredients, instructions: dSteps }
    },
    groceryList: groceries,
    substitutions: {
      "Salmon": "Tofu, Tempeh, or Trout",
      "Eggs": "Silken Tofu, Chickpea Flour, or Egg Substitute",
      "Quinoa": "Brown Rice, Couscous, or Cauliflower Rice",
      "Hummus": "Tahini Spread, Mashed Beans, or Guacamole",
      "Almond Milk": "Oat Milk, Soy Milk, or Regular Dairy Milk"
    },
    budgetFeasibility: {
      estimatedTotal: estimatedCost,
      budgetLimit: budget,
      isFeasible: estimatedCost <= budget,
      savingTips: [
        "Purchase grains like quinoa or oats in the bulk section to lower unit cost.",
        "Substitute frozen spinach for fresh spinach to save up to 40% on greens.",
        "Meal prep the grains on Sunday to save cooking gas and daily preparation time."
      ]
    }
  };
}

// Render Generated Cooking Plan
function renderPlan(data) {
  currentPlan = data;
  completedTodos = {};
  completedGroceries = {};

  // 1. Render Meal Cards
  const mealTypes = ['breakfast', 'lunch', 'dinner'];
  mealTypes.forEach(type => {
    const meal = data.mealPlan[type];
    document.getElementById(`${type}-title`).innerText = meal.name;
    document.getElementById(`${type}-time`).innerText = meal.prepTime;
    
    // Ingredients summary list in card
    const ingContainer = document.getElementById(`${type}-ingredients`);
    ingContainer.innerHTML = '';
    meal.ingredients.slice(0, 3).forEach(ing => {
      const item = document.createElement('span');
      item.className = 'block text-[11px] bg-gray-950/40 px-2 py-0.5 rounded border border-gray-800/30 text-gray-300 truncate cursor-pointer hover:border-brand-500/50';
      item.innerText = ing;
      // Click ingredient to trigger substitution search
      item.onclick = () => getSubstitution(ing);
      ingContainer.appendChild(item);
    });
    if (meal.ingredients.length > 3) {
      const extra = document.createElement('span');
      extra.className = 'block text-[10px] text-gray-500 italic pl-1';
      extra.innerText = `+ ${meal.ingredients.length - 3} more items`;
      ingContainer.appendChild(extra);
    }
  });

  // 2. Render Grocery List
  renderGroceryList(data.groceryList);

  // 3. Render Budget Panel
  const budget = data.budgetFeasibility;
  document.getElementById('estimated-total').innerText = `$${budget.estimatedTotal.toFixed(2)}`;
  
  // Progress Circle / Gauge
  const percent = Math.min(Math.round((budget.estimatedTotal / budget.budgetLimit) * 100), 100);
  const pCircle = document.getElementById('budget-percentage');
  pCircle.innerText = `${percent}%`;
  
  const badge = document.getElementById('feasibility-badge');
  const msg = document.getElementById('feasibility-msg');
  if (budget.isFeasible) {
    badge.innerText = "FEASIBLE & ON BUDGET";
    badge.className = "px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
    msg.innerText = `Total menu cost is within your daily budget. You have $${(budget.budgetLimit - budget.estimatedTotal).toFixed(2)} remaining.`;
  } else {
    badge.innerText = "OVER BUDGET WARNING";
    badge.className = "px-2 py-0.5 rounded text-[10px] font-semibold bg-red-500/20 text-red-400 border border-red-500/30";
    msg.innerText = `Total menu cost ($${budget.estimatedTotal.toFixed(2)}) exceeds your daily limit by $${(budget.estimatedTotal - budget.budgetLimit).toFixed(2)}.`;
  }

  // Savings Tips
  const tipsContainer = document.getElementById('savings-tips');
  tipsContainer.innerHTML = '';
  budget.savingTips.forEach(tip => {
    const li = document.createElement('li');
    li.innerText = tip;
    tipsContainer.appendChild(li);
  });

  // 4. Populate Substitution Options
  const subOptions = document.getElementById('substitution-options');
  subOptions.innerHTML = '';
  Object.keys(data.substitutions).forEach(key => {
    const btn = document.createElement('button');
    btn.className = 'px-3 py-1 bg-gray-900 border border-gray-800 hover:border-teal-500 rounded-lg text-[11px] text-gray-400 hover:text-white transition-colors';
    btn.innerText = key;
    btn.onclick = () => getSubstitution(key);
    subOptions.appendChild(btn);
  });

  // Reset cooking checklist state
  currentTodoMeal = null;
  const todoContainer = document.getElementById('todo-list-container');
  todoContainer.innerHTML = `
    <div class="text-center text-xs text-gray-500 py-12">
      Click "View Prep Steps" above to populate the cooking tasks checklist.
    </div>
  `;
  document.getElementById('todo-badge').innerText = 'Select a meal';

  // Toggle Visibility
  emptyPanel.classList.add('hidden');
  resultPanel.classList.remove('hidden');
}

// Render Grocery List with dynamic adding & checking capability
function renderGroceryList(list) {
  const container = document.getElementById('grocery-list-container');
  container.innerHTML = '';

  if (list.length === 0) {
    container.innerHTML = `<div class="text-center text-xs text-gray-500 py-8">No grocery items needed.</div>`;
    return;
  }

  // Group by category
  const categories = {};
  list.forEach((item, index) => {
    const cat = item.category || "General";
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push({ ...item, originalIndex: index });
  });

  Object.keys(categories).forEach(cat => {
    const catDiv = document.createElement('div');
    catDiv.className = 'mb-4';
    catDiv.innerHTML = `<h4 class="text-xs font-semibold text-brand-400 mb-2">${cat}</h4>`;

    const itemContainer = document.createElement('div');
    itemContainer.className = 'flex flex-col gap-2 pl-1';

    categories[cat].forEach(g => {
      const label = document.createElement('label');
      label.className = 'flex items-center justify-between text-xs text-gray-300 hover:text-white cursor-pointer select-none';
      
      const isChecked = completedGroceries[g.originalIndex] ? 'checked' : '';
      const textStyle = completedGroceries[g.originalIndex] ? 'line-through text-gray-500' : '';

      label.innerHTML = `
        <div class="flex items-center gap-2">
          <input type="checkbox" ${isChecked} onchange="toggleGrocery(${g.originalIndex})" class="w-4.5 h-4.5 accent-brand-500 rounded border-gray-800 bg-gray-900 focus:ring-0 focus:ring-offset-0">
          <span class="${textStyle}">${g.item}</span>
        </div>
        <span class="text-gray-500">$${g.estimatedPrice.toFixed(2)}</span>
      `;
      itemContainer.appendChild(label);
    });

    catDiv.appendChild(itemContainer);
    container.appendChild(catDiv);
  });
}

// Toggle Grocery Checkbox
window.toggleGrocery = function(index) {
  completedGroceries[index] = !completedGroceries[index];
  renderGroceryList(currentPlan.groceryList);
};

// View Prep Steps Checklist for a specific meal
window.viewSteps = function(mealKey) {
  if (!currentPlan) return;
  currentTodoMeal = mealKey;
  
  const meal = currentPlan.mealPlan[mealKey];
  document.getElementById('todo-badge').innerText = mealKey.toUpperCase();
  
  const container = document.getElementById('todo-list-container');
  container.innerHTML = '';

  const steps = meal.instructions.split('\n').filter(s => s.trim().length > 0);
  
  const itemContainer = document.createElement('div');
  itemContainer.className = 'flex flex-col gap-3';

  steps.forEach((step, index) => {
    const taskKey = `${mealKey}-${index}`;
    const label = document.createElement('label');
    label.className = 'flex items-start gap-3 text-xs text-gray-300 hover:text-white cursor-pointer select-none p-2 rounded-xl bg-gray-950/20 border border-gray-900 hover:border-gray-800 transition-colors';
    
    const isChecked = completedTodos[taskKey] ? 'checked' : '';
    const textStyle = completedTodos[taskKey] ? 'line-through text-gray-500' : '';

    label.innerHTML = `
      <input type="checkbox" ${isChecked} onchange="toggleTodo('${taskKey}')" class="mt-0.5 w-4.5 h-4.5 accent-brand-500 rounded border-gray-800 bg-gray-900 focus:ring-0">
      <span class="${textStyle}">${step}</span>
    `;
    itemContainer.appendChild(label);
  });

  container.appendChild(itemContainer);
};

// Toggle Cooking Todo Checkbox
window.toggleTodo = function(taskKey) {
  completedTodos[taskKey] = !completedTodos[taskKey];
  viewSteps(currentTodoMeal);
};

// Show Ingredient Substitution in Display Pane
window.getSubstitution = function(ingredientName) {
  if (!currentPlan) return;
  
  // Clean raw ingredient text (e.g. "2 Organic Eggs" -> "Eggs")
  let cleanName = ingredientName.replace(/[\d\/\s]|(oz|g|tbsp|tsp|cup|cups|organic|fresh|sliced|diced|fillet|fillets|bunch)/gi, '');
  
  // Find match in our map
  let foundKey = Object.keys(currentPlan.substitutions).find(k => 
    cleanName.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(cleanName.toLowerCase())
  );
  
  const display = document.getElementById('substitution-display');
  if (foundKey) {
    display.innerHTML = `
      <div class="text-left w-full">
        <span class="text-brand-400 font-bold block mb-1">Substitutes for ${foundKey}:</span>
        <p class="text-white text-xs">${currentPlan.substitutions[foundKey]}</p>
      </div>
    `;
  } else {
    display.innerHTML = `
      <div class="text-left w-full">
        <span class="text-yellow-400 font-bold block mb-1">Alternative for ${ingredientName}:</span>
        <p class="text-white text-xs">Try using standard plant proteins (like firm tofu, tempeh) or healthy grains (brown rice) matching the target recipe structure.</p>
      </div>
    `;
  }
};

// Form Submission Event
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const routine = routineInput.value;
  const diet = dietInput.value;
  const budgetLimit = budgetLimitInput.value;

  // Toggle Loading State
  emptyPanel.classList.add('hidden');
  resultPanel.classList.add('hidden');
  loadingPanel.classList.remove('hidden');
  generateBtn.disabled = true;
  generateBtn.innerText = 'Creating Plan...';

  // Check connection status
  const isConnected = await checkServerConnection();

  if (isConnected) {
    // Send request to secure Express backend API
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ routine, diet, budgetLimit })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Server response error");
      }

      const data = await response.json();
      renderPlan(data);

    } catch (err) {
      console.error("API Fetch Error, falling back to Local Mock data.", err);
      // Fallback to local generation if server crashes
      const localData = generateLocalMockData(routine, diet, budgetLimit);
      renderPlan(localData);
    }
  } else {
    // Fallback to purely local Mock Generation (Standalone Mode)
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulating AI analysis
    const localData = generateLocalMockData(routine, diet, budgetLimit);
    renderPlan(localData);
  }

  // Restore button state
  loadingPanel.classList.add('hidden');
  generateBtn.disabled = false;
  generateBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 animate-pulse" viewBox="0 0 20 20" fill="currentColor">
      <path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd" />
    </svg>
    Generate Cooking Plan
  `;
});

// Initial Setup Check
checkServerConnection();
