import type { RecipeIngredient, VaultRecipe } from './officialRecipes';
import type { SupportedLangCode } from '../utils/appLanguage';
import { OFFICIAL_RECIPES_JA } from './officialRecipesJa';

export interface RecipeTranslation {
  title: string;
  teaser: string;
  tags: string[];
  ingredients: RecipeIngredient[];
  instructions: string;
}

export const OFFICIAL_RECIPES_EN: Record<string, RecipeTranslation> = {
  "proj_rec_001": {
    "title": "Perfect Restaurant-Style Syrnyky",
    "teaser": "Tender on the inside with a crisp golden crust and no excess flour.",
    "tags": [
      "⚡ Breakfast",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Farmer's cheese (5–9% fat)",
        "amount": "400 g"
      },
      {
        "name": "Egg yolk",
        "amount": "1 pc"
      },
      {
        "name": "Wheat flour",
        "amount": "2.5 tbsp"
      },
      {
        "name": "Sugar + vanilla",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Press excess moisture out of the farmer's cheese through a paper towel or cheesecloth.\n2. Mash with the egg yolk, sugar, and vanilla until smooth.\n3. Add flour and shape into thick patties.\n4. Fry over low heat for 3–4 min per side."
  },
  "proj_rec_002": {
    "title": "One-Pan Shakshuka with Feta",
    "teaser": "A fragrant, spiced breakfast in 15 minutes with minimal dishes.",
    "tags": [
      "⚡ 15 min",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Peeled tomatoes",
        "amount": "400 g"
      },
      {
        "name": "Eggs",
        "amount": "3 pcs"
      },
      {
        "name": "Bell pepper + onion",
        "amount": "1 pc"
      },
      {
        "name": "Feta cheese",
        "amount": "50 g"
      }
    ],
    "instructions": "1. Sauté the onion and bell pepper with spices for 4 min.\n2. Pour in the tomatoes and simmer for 5 min.\n3. Crack the eggs into shallow wells, cover, and cook for 4 min.\n4. Top with crumbled feta and fresh herbs."
  },
  "proj_rec_003": {
    "title": "Avocado Toast with Poached Eggs",
    "teaser": "A classic café-style breakfast at home for a third of the price.",
    "tags": [
      "⚡ 12 min",
      "🥑 Fitness"
    ],
    "ingredients": [
      {
        "name": "Sourdough bread",
        "amount": "2 slices"
      },
      {
        "name": "Ripe avocado",
        "amount": "0.5 pc"
      },
      {
        "name": "Eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Lemon juice + salt",
        "amount": "1 tsp"
      }
    ],
    "instructions": "1. Toast the bread in a dry skillet.\n2. Mash the avocado with lemon juice and salt.\n3. Poach the eggs in simmering water with a splash of vinegar for 3 min.\n4. Spread the avocado on toast, top with poached eggs, and season with black pepper."
  },
  "proj_rec_004": {
    "title": "Coconut Milk Oatmeal with Caramelized Banana",
    "teaser": "A creamy breakfast that keeps you energized for 4 hours.",
    "tags": [
      "🌱 Vegan",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Rolled oats",
        "amount": "100 g"
      },
      {
        "name": "Coconut milk",
        "amount": "250 ml"
      },
      {
        "name": "Banana",
        "amount": "1 pc"
      },
      {
        "name": "Maple syrup or honey",
        "amount": "1 tbsp"
      }
    ],
    "instructions": "1. Combine the oats with coconut milk and simmer over low heat for 8–10 min.\n2. Pan-sear the banana slices with a drizzle of honey or syrup for 2 min.\n3. Serve the oatmeal topped with caramelized banana and nuts."
  },
  "proj_rec_005": {
    "title": "French Omelette with Cheese and Herbs",
    "teaser": "Airy, creamy texture using classic French bistro technique.",
    "tags": [
      "⚡ 10 min",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Eggs",
        "amount": "3 pcs"
      },
      {
        "name": "Butter",
        "amount": "15 g"
      },
      {
        "name": "Hard cheese",
        "amount": "30 g"
      },
      {
        "name": "Chives or dill",
        "amount": "1 bunch"
      }
    ],
    "instructions": "1. Whisk the eggs with a pinch of salt using a fork.\n2. Melt the butter over medium heat, pour in the eggs, and stir briskly for 40 sec.\n3. Add grated cheese, fold into a neat roll, and garnish with herbs."
  },
  "proj_rec_006": {
    "title": "Fluffy Kefir American Pancakes",
    "teaser": "Tall, cloud-soft pancakes that turn out great on the first try.",
    "tags": [
      "🥞 Breakfast",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Kefir",
        "amount": "250 ml"
      },
      {
        "name": "Flour",
        "amount": "180 g"
      },
      {
        "name": "Egg",
        "amount": "1 pc"
      },
      {
        "name": "Baking powder + baking soda",
        "amount": "1 tsp"
      },
      {
        "name": "Sugar",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Whisk together kefir, egg, and sugar.\n2. Stir in the flour, baking powder, and baking soda until a thick batter forms.\n3. Cook on a dry skillet until bubbles appear on top, flip, and cook for 1 min more."
  },
  "proj_rec_007": {
    "title": "Yogurt Belgian Waffles",
    "teaser": "Crispy outside and tender inside — ideal with fresh berries.",
    "tags": [
      "🧇 Baking",
      "✨ Hit"
    ],
    "ingredients": [
      {
        "name": "Greek yogurt",
        "amount": "200 g"
      },
      {
        "name": "Eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Flour",
        "amount": "160 g"
      },
      {
        "name": "Melted butter",
        "amount": "40 g"
      }
    ],
    "instructions": "1. Whisk the eggs with Greek yogurt and melted butter.\n2. Fold in the flour and baking powder.\n3. Bake in a waffle iron for 4–5 min until golden brown."
  },
  "proj_rec_008": {
    "title": "Bruschetta with Ricotta, Honey, and Figs",
    "teaser": "A restaurant-worthy breakfast starter ready in 7 minutes.",
    "tags": [
      "👑 Premium",
      "⚡ 10 min"
    ],
    "ingredients": [
      {
        "name": "Baguette or ciabatta",
        "amount": "4 slices"
      },
      {
        "name": "Ricotta cheese",
        "amount": "120 g"
      },
      {
        "name": "Figs or pear",
        "amount": "2 pcs"
      },
      {
        "name": "Honey + walnuts",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Toast the baguette slices until crisp and golden.\n2. Spread generously with ricotta.\n3. Top with sliced figs, drizzle with honey, and scatter walnuts on top."
  },
  "proj_rec_009": {
    "title": "Mango Coconut Chia Pudding",
    "teaser": "Takes 5 minutes to prep at night — just grab it from the fridge in the morning.",
    "tags": [
      "🌱 Vegan",
      "📦 Meal Prep"
    ],
    "ingredients": [
      {
        "name": "Chia seeds",
        "amount": "4 tbsp"
      },
      {
        "name": "Coconut milk",
        "amount": "300 ml"
      },
      {
        "name": "Ripe mango",
        "amount": "1 pc"
      },
      {
        "name": "Honey or syrup",
        "amount": "1 tbsp"
      }
    ],
    "instructions": "1. Mix the chia seeds, coconut milk, and syrup, then refrigerate overnight.\n2. In the morning, blend the mango into a smooth purée and spoon it on top."
  },
  "proj_rec_010": {
    "title": "Smoked Salmon & Cream Cheese Scramble",
    "teaser": "A high-protein, business-class morning favorite.",
    "tags": [
      "💪 Protein",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Eggs",
        "amount": "3 pcs"
      },
      {
        "name": "Lightly salted salmon",
        "amount": "60 g"
      },
      {
        "name": "Cream cheese",
        "amount": "1 tbsp"
      },
      {
        "name": "Butter",
        "amount": "10 g"
      }
    ],
    "instructions": "1. Cook the whisked eggs slowly over low heat, stirring gently and continuously.\n2. Fold in the cream cheese right at the end.\n3. Serve topped with salmon slices and fresh dill."
  },
  "proj_rec_011": {
    "title": "Homemade Honey Nut Granola",
    "teaser": "4 times cheaper than store-bought and without excess refined sugar.",
    "tags": [
      "💰 Budget",
      "📦 Pantry Staple"
    ],
    "ingredients": [
      {
        "name": "Old-fashioned rolled oats",
        "amount": "300 g"
      },
      {
        "name": "Mixed nuts and seeds",
        "amount": "120 g"
      },
      {
        "name": "Honey",
        "amount": "80 g"
      },
      {
        "name": "Coconut oil",
        "amount": "30 g"
      }
    ],
    "instructions": "1. Toss the oats, chopped nuts, honey, and melted coconut oil together.\n2. Spread in an even, thin layer on a baking sheet.\n3. Bake at 160°C for 20–25 min, stirring twice."
  },
  "proj_rec_012": {
    "title": "Classic Crispy Deruny (Potato Pancakes) with Sour Cream",
    "teaser": "True Ukrainian comfort classic with a crisp golden crust.",
    "tags": [
      "🇺🇦 Classic",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Potatoes",
        "amount": "600 g"
      },
      {
        "name": "Yellow onion",
        "amount": "1 pc"
      },
      {
        "name": "Egg",
        "amount": "1 pc"
      },
      {
        "name": "Flour",
        "amount": "2 tbsp"
      },
      {
        "name": "Sour cream",
        "amount": "for serving"
      }
    ],
    "instructions": "1. Finely grate the potatoes and onion, then drain off any excess liquid.\n2. Mix in the egg, flour, salt, and pepper.\n3. Fry in hot oil for 3 min per side until crisp and golden."
  },
  "proj_rec_013": {
    "title": "20-Minute Homemade Spicy Ramen",
    "teaser": "Rich, savory broth from simple ingredients at a third of takeout cost.",
    "tags": [
      "💰 Budget",
      "🌶️ Spicy"
    ],
    "ingredients": [
      {
        "name": "Ramen noodles",
        "amount": "200 g"
      },
      {
        "name": "Eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Soy sauce",
        "amount": "3 tbsp"
      },
      {
        "name": "Broth",
        "amount": "700 ml"
      },
      {
        "name": "Garlic + ginger",
        "amount": "15 g"
      }
    ],
    "instructions": "1. Soft-boil the eggs for 6.5 min.\n2. Sauté the garlic, ginger, and chili for 30 sec.\n3. Pour in the broth and soy sauce.\n4. Add cooked noodles, halved eggs, and sliced scallions."
  },
  "proj_rec_014": {
    "title": "Ukrainian Borscht with Pampushky",
    "teaser": "Vibrant ruby-red borscht with deep, hearty flavor.",
    "tags": [
      "🇺🇦 Classic",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Beets",
        "amount": "2 pcs"
      },
      {
        "name": "Cabbage + potatoes",
        "amount": "600 g"
      },
      {
        "name": "Bone-in meat",
        "amount": "500 g"
      },
      {
        "name": "Tomato paste + carrot + onion",
        "amount": "for sautéing"
      }
    ],
    "instructions": "1. Simmer the meat in water for 45 min to make broth.\n2. Sauté the beets, carrot, onion, and tomato paste.\n3. Add diced potatoes and shredded cabbage to the broth, then stir in the sautéed veggies after 10 min.\n4. Add minced garlic and let rest for 20 min before serving."
  },
  "proj_rec_015": {
    "title": "Roasted Pumpkin & Ginger Cream Soup",
    "teaser": "Velvety, warming soup topped with crunchy pumpkin seeds.",
    "tags": [
      "🌱 Vegan",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Peeled pumpkin",
        "amount": "700 g"
      },
      {
        "name": "Coconut milk or cream",
        "amount": "200 ml"
      },
      {
        "name": "Onion + garlic + ginger",
        "amount": "100 g"
      },
      {
        "name": "Pumpkin seeds",
        "amount": "30 g"
      }
    ],
    "instructions": "1. Roast the pumpkin cubes tossed with oil at 200°C for 25 min.\n2. Sauté the onion, garlic, and ginger, then add roasted pumpkin and 400 ml water.\n3. Blend until silky smooth, stir in coconut milk or cream, and warm through."
  },
  "proj_rec_016": {
    "title": "Tom Yum with Shrimp and Coconut Milk",
    "teaser": "The iconic Thai hot-and-sour soup made right at home.",
    "tags": [
      "👑 Premium",
      "🌶️ Asian"
    ],
    "ingredients": [
      {
        "name": "King prawns",
        "amount": "300 g"
      },
      {
        "name": "Tom Yum paste",
        "amount": "2 tbsp"
      },
      {
        "name": "Coconut milk",
        "amount": "400 ml"
      },
      {
        "name": "Mushrooms + cherry tomatoes",
        "amount": "250 g"
      },
      {
        "name": "Lime + cilantro",
        "amount": "1 pc"
      }
    ],
    "instructions": "1. Bring 600 ml broth to a boil with the Tom Yum paste.\n2. Add the mushrooms and coconut milk, and simmer for 5 min.\n3. Stir in the shrimp and cherry tomatoes and cook for 3 min.\n4. Finish with fresh lime juice and cilantro."
  },
  "proj_rec_017": {
    "title": "Broccoli Cheddar Cream Soup with Croutons",
    "teaser": "Rich, velvety comfort in just 20 minutes.",
    "tags": [
      "⚡ 20 min",
      "🧀 Cheesy"
    ],
    "ingredients": [
      {
        "name": "Broccoli",
        "amount": "400 g"
      },
      {
        "name": "Potatoes",
        "amount": "250 g"
      },
      {
        "name": "Processed cheese or cheddar",
        "amount": "180 g"
      },
      {
        "name": "Broth or water",
        "amount": "800 ml"
      }
    ],
    "instructions": "1. Simmer the potatoes and broccoli in broth for 12 min.\n2. Blend until completely smooth.\n3. Stir in grated cheese until melted and serve with crispy croutons."
  },
  "proj_rec_018": {
    "title": "Chicken Broth with Homemade Noodles",
    "teaser": "Golden, soothing chicken soup loaded with fresh herbs.",
    "tags": [
      "💰 Budget",
      "🍲 Classic"
    ],
    "ingredients": [
      {
        "name": "Chicken thighs",
        "amount": "500 g"
      },
      {
        "name": "Carrot + onion",
        "amount": "2 pcs"
      },
      {
        "name": "Egg noodles",
        "amount": "120 g"
      },
      {
        "name": "Dill + parsley",
        "amount": "1 bunch"
      }
    ],
    "instructions": "1. Cover the chicken with cold water, bring to a boil, and skim off any foam.\n2. Add whole carrot and onion and simmer gently for 40 min.\n3. Remove the chicken, shred the meat, return it to the pot with the noodles and herbs."
  },
  "proj_rec_019": {
    "title": "Roasted Tomato, Bell Pepper & Basil Soup",
    "teaser": "Aromatic Italian soup finished with mozzarella.",
    "tags": [
      "🇮🇹 Italian",
      "🌱 Vegetarian"
    ],
    "ingredients": [
      {
        "name": "Ripe tomatoes",
        "amount": "700 g"
      },
      {
        "name": "Red bell peppers",
        "amount": "2 pcs"
      },
      {
        "name": "Garlic",
        "amount": "1 head"
      },
      {
        "name": "Fresh basil + olive oil",
        "amount": "30 g"
      }
    ],
    "instructions": "1. Roast the tomatoes, bell peppers, and garlic at 200°C for 25 min.\n2. Blend everything with fresh basil and 200 ml broth until smooth.\n3. Serve with a drizzle of olive oil and crusty croutons."
  },
  "proj_rec_020": {
    "title": "Cream of Mushroom Soup with Truffle Oil",
    "teaser": "Deep woodland aroma worthy of a fine-dining restaurant.",
    "tags": [
      "🍄 Mushroom",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Button or porcini mushrooms",
        "amount": "500 g"
      },
      {
        "name": "Onion + garlic",
        "amount": "1 pc"
      },
      {
        "name": "Heavy cream (20% fat)",
        "amount": "200 ml"
      },
      {
        "name": "Broth",
        "amount": "500 ml"
      }
    ],
    "instructions": "1. Brown the mushrooms and onion well in butter.\n2. Pour in the broth and simmer for 10 min.\n3. Blend until smooth, add the cream, and warm through for 2 min."
  },
  "proj_rec_021": {
    "title": "Turkish Red Lentil Soup",
    "teaser": "Spiced, hearty, and super budget-friendly soup brightened with lemon.",
    "tags": [
      "💰 Budget",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Red lentils",
        "amount": "250 g"
      },
      {
        "name": "Carrot + onion",
        "amount": "2 pcs"
      },
      {
        "name": "Tomato paste + paprika + dried mint",
        "amount": "2 tbsp"
      },
      {
        "name": "Water",
        "amount": "1.2 L"
      }
    ],
    "instructions": "1. Sauté the onion and carrot with tomato paste.\n2. Add rinsed lentils and water, then simmer for 15 min.\n3. Blend until creamy and serve with a fresh lemon wedge."
  },
  "proj_rec_022": {
    "title": "French Onion Soup with Cheesy Toast",
    "teaser": "Sweet caramelized onions in a deeply savory broth.",
    "tags": [
      "🇫🇷 Bistro",
      "🧀 Cheesy"
    ],
    "ingredients": [
      {
        "name": "Yellow onions",
        "amount": "700 g"
      },
      {
        "name": "Butter",
        "amount": "50 g"
      },
      {
        "name": "Beef broth",
        "amount": "1 L"
      },
      {
        "name": "Baguette + Gruyère cheese",
        "amount": "150 g"
      }
    ],
    "instructions": "1. Slowly caramelize the thinly sliced onions in butter for 30 min.\n2. Pour in the beef broth, add thyme, and simmer for 15 min.\n3. Float cheesy toasted baguette slices on top and broil for 3 min."
  },
  "proj_rec_023": {
    "title": "Miso Soup with Tofu and Wakame",
    "teaser": "Light, comforting Japanese soup in 10 minutes.",
    "tags": [
      "⚡ 10 min",
      "🇯🇵 Asian"
    ],
    "ingredients": [
      {
        "name": "Miso paste",
        "amount": "2 tbsp"
      },
      {
        "name": "Tofu",
        "amount": "150 g"
      },
      {
        "name": "Wakame seaweed",
        "amount": "10 g"
      },
      {
        "name": "Scallions",
        "amount": "2 stalks"
      }
    ],
    "instructions": "1. Soak the wakame in hot water for 3 min.\n2. Bring 600 ml water to a gentle simmer, remove from heat, and whisk in the miso paste.\n3. Add diced tofu, wakame, and sliced scallions."
  },
  "proj_rec_024": {
    "title": "Hearty Meat Solyanka",
    "teaser": "Rich, tangy soup loaded with smoked meats, olives, and lemon.",
    "tags": [
      "🔥 Hearty",
      "🍲 Classic"
    ],
    "ingredients": [
      {
        "name": "Assorted smoked & cooked meats",
        "amount": "450 g"
      },
      {
        "name": "Dill pickles",
        "amount": "3 pcs"
      },
      {
        "name": "Tomato paste + onion",
        "amount": "3 tbsp"
      },
      {
        "name": "Black olives + lemon",
        "amount": "100 g"
      }
    ],
    "instructions": "1. Sauté the onion, diced pickles, and tomato paste.\n2. Add chopped meats to simmering broth and cook for 15 min.\n3. Stir in the sautéed mixture and olives, then simmer for 10 min more."
  },
  "proj_rec_025": {
    "title": "Roman-Style Pasta Carbonara",
    "teaser": "Silky, creamy emulsion without heavy cream — just cheese, egg yolks, and bacon.",
    "tags": [
      "⚡ 18 min",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Spaghetti",
        "amount": "200 g"
      },
      {
        "name": "Bacon or pancetta",
        "amount": "100 g"
      },
      {
        "name": "Egg yolks",
        "amount": "3 pcs"
      },
      {
        "name": "Parmesan",
        "amount": "60 g"
      }
    ],
    "instructions": "1. Boil the spaghetti until al dente.\n2. Crisp the bacon in a skillet, then turn off the heat.\n3. Whisk together the egg yolks, grated Parmesan, and black pepper.\n4. Toss the pasta into the skillet with 3 tbsp pasta water and stir in the egg mixture off the heat."
  },
  "proj_rec_026": {
    "title": "Classic Pasta Bolognese",
    "teaser": "Rich, meaty tomato ragù that wins you over from the first forkful.",
    "tags": [
      "🇮🇹 Italian",
      "🔥 Hearty"
    ],
    "ingredients": [
      {
        "name": "Tagliatelle or spaghetti",
        "amount": "350 g"
      },
      {
        "name": "Ground beef",
        "amount": "400 g"
      },
      {
        "name": "Crushed or whole tomatoes in juice",
        "amount": "400 g"
      },
      {
        "name": "Carrot + celery + onion",
        "amount": "200 g"
      }
    ],
    "instructions": "1. Sauté the finely diced vegetables for 5 min.\n2. Add the ground beef and brown thoroughly.\n3. Pour in the tomatoes and simmer gently for 25 min.\n4. Serve tossed with pasta and grated Parmesan."
  },
  "proj_rec_027": {
    "title": "Creamy Chicken & Mushroom Pasta",
    "teaser": "Luscious creamy crowd-pleaser ready in 20 minutes.",
    "tags": [
      "⚡ 20 min",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Fettuccine or penne",
        "amount": "250 g"
      },
      {
        "name": "Chicken breast",
        "amount": "300 g"
      },
      {
        "name": "Button mushrooms",
        "amount": "200 g"
      },
      {
        "name": "Heavy cream (20% fat) + Parmesan",
        "amount": "200 ml"
      }
    ],
    "instructions": "1. Sauté the chicken and mushrooms with garlic for 7 min.\n2. Pour in the cream and simmer for 4 min.\n3. Toss with cooked pasta and grated Parmesan until glossy."
  },
  "proj_rec_028": {
    "title": "Chicken Pad Thai with Peanuts",
    "teaser": "Thai stir-fried rice noodles balancing sweet, tangy, and spicy notes.",
    "tags": [
      "🇹🇭 Asian",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Rice noodles",
        "amount": "200 g"
      },
      {
        "name": "Chicken breast",
        "amount": "250 g"
      },
      {
        "name": "Eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Tamarind or soy sauce + lime",
        "amount": "4 tbsp"
      },
      {
        "name": "Roasted peanuts",
        "amount": "40 g"
      }
    ],
    "instructions": "1. Soak the rice noodles in warm water for 15 min.\n2. Stir-fry the chicken in a hot wok, push aside, and scramble the eggs.\n3. Add the drained noodles and sauce, tossing over high heat for 3 min.\n4. Top with crushed peanuts and a squeeze of fresh lime."
  },
  "proj_rec_029": {
    "title": "Teriyaki Beef Udon",
    "teaser": "Juicy, savory Asian noodles for a quick weeknight dinner.",
    "tags": [
      "⚡ 20 min",
      "🇯🇵 Asian"
    ],
    "ingredients": [
      {
        "name": "Udon noodles",
        "amount": "250 g"
      },
      {
        "name": "Thinly sliced beef",
        "amount": "250 g"
      },
      {
        "name": "Bell pepper + carrot + broccoli",
        "amount": "200 g"
      },
      {
        "name": "Teriyaki sauce",
        "amount": "4 tbsp"
      }
    ],
    "instructions": "1. Sear the beef over high heat for 3 min.\n2. Add the vegetables and stir-fry for 3 min.\n3. Toss in the cooked udon and teriyaki sauce and heat through for 2 min."
  },
  "proj_rec_030": {
    "title": "Pasta Cacio e Pepe",
    "teaser": "A Roman masterpiece made with just 3 ingredients.",
    "tags": [
      "⚡ 15 min",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Spaghetti or tonnarelli",
        "amount": "200 g"
      },
      {
        "name": "Pecorino or Parmesan cheese",
        "amount": "80 g"
      },
      {
        "name": "Whole black peppercorns",
        "amount": "1.5 tsp"
      }
    ],
    "instructions": "1. Toast freshly cracked black pepper in a dry skillet for 30 sec.\n2. Pour in a ladleful of starchy pasta cooking water.\n3. Add the pasta and finely grated cheese, tossing vigorously until a creamy emulsion coats the strands."
  },
  "proj_rec_031": {
    "title": "Garlic Lemon Shrimp Pasta",
    "teaser": "Light Mediterranean dinner ready in 15 minutes.",
    "tags": [
      "🦐 Seafood",
      "⚡ 15 min"
    ],
    "ingredients": [
      {
        "name": "Linguine",
        "amount": "200 g"
      },
      {
        "name": "Peeled shrimp",
        "amount": "250 g"
      },
      {
        "name": "Butter + garlic",
        "amount": "30 g"
      },
      {
        "name": "Lemon + parsley",
        "amount": "1 pc"
      }
    ],
    "instructions": "1. Sauté the garlic in butter for 30 sec, then add the shrimp and cook for 2 min.\n2. Pour in a splash of pasta water and fresh lemon juice.\n3. Toss with hot linguine and chopped parsley."
  },
  "proj_rec_032": {
    "title": "Pesto & Cherry Tomato Pasta",
    "teaser": "The fastest Italian dinner in just 12 minutes.",
    "tags": [
      "⚡ 12 min",
      "🌱 Vegetarian"
    ],
    "ingredients": [
      {
        "name": "Fusilli or spaghetti",
        "amount": "200 g"
      },
      {
        "name": "Basil pesto",
        "amount": "3 tbsp"
      },
      {
        "name": "Cherry tomatoes",
        "amount": "150 g"
      },
      {
        "name": "Mini mozzarella balls",
        "amount": "100 g"
      }
    ],
    "instructions": "1. Boil the pasta until al dente.\n2. Toss the hot pasta with pesto, halved cherry tomatoes, and mini mozzarella balls."
  },
  "proj_rec_033": {
    "title": "Lasagna Bolognese with Béchamel",
    "teaser": "Festive Italian layered bake with bubbling cheese.",
    "tags": [
      "🇮🇹 Italian",
      "🔥 Hearty"
    ],
    "ingredients": [
      {
        "name": "Lasagna sheets",
        "amount": "250 g"
      },
      {
        "name": "Ground meat + tomato sauce",
        "amount": "600 g"
      },
      {
        "name": "Béchamel sauce",
        "amount": "500 ml"
      },
      {
        "name": "Mozzarella + Parmesan",
        "amount": "200 g"
      }
    ],
    "instructions": "1. Prepare the meat sauce and béchamel.\n2. Layer in a baking dish: meat sauce → lasagna sheets → béchamel → cheese.\n3. Bake at 180°C for 35 min until bubbling and golden on top."
  },
  "proj_rec_034": {
    "title": "Penne Arrabbiata (Spicy Tomato Sauce)",
    "teaser": "Budget-friendly, vibrant, and fiery Italian classic.",
    "tags": [
      "💰 Budget",
      "🌶️ Spicy"
    ],
    "ingredients": [
      {
        "name": "Penne",
        "amount": "200 g"
      },
      {
        "name": "Peeled tomatoes",
        "amount": "400 g"
      },
      {
        "name": "Garlic + chili pepper",
        "amount": "3 cloves"
      },
      {
        "name": "Olive oil + parsley",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Sauté the garlic and chili in olive oil.\n2. Add the tomatoes and simmer for 10 min.\n3. Toss with cooked penne and fresh chopped parsley."
  },
  "proj_rec_035": {
    "title": "Shiitake & Sesame Soba Noodles",
    "teaser": "Buckwheat noodles packed with rich umami flavor.",
    "tags": [
      "🌱 Vegan",
      "🇯🇵 Asian"
    ],
    "ingredients": [
      {
        "name": "Soba noodles",
        "amount": "200 g"
      },
      {
        "name": "Shiitake or button mushrooms",
        "amount": "200 g"
      },
      {
        "name": "Soy sauce + sesame oil",
        "amount": "3 tbsp"
      },
      {
        "name": "Sesame seeds + scallions",
        "amount": "20 g"
      }
    ],
    "instructions": "1. Boil the soba noodles for 5 min and rinse under cold water.\n2. Sauté the mushrooms until golden brown.\n3. Toss everything with soy sauce, sesame oil, scallions, and sesame seeds."
  },
  "proj_rec_036": {
    "title": "Three-Cheese Baked Mac & Cheese",
    "teaser": "Classic American comfort food with a crisp golden crust.",
    "tags": [
      "🧀 Cheesy",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Elbow macaroni",
        "amount": "300 g"
      },
      {
        "name": "Cheddar + mozzarella + Parmesan",
        "amount": "250 g"
      },
      {
        "name": "Milk + butter + flour",
        "amount": "400 ml"
      }
    ],
    "instructions": "1. Make a smooth béchamel sauce and melt the grated cheeses into it.\n2. Fold in the cooked elbow macaroni.\n3. Bake at 200°C for 10 min until golden and bubbling on top."
  },
  "proj_rec_037": {
    "title": "Chef's Butter-Basted Garlic Rosemary Steak",
    "teaser": "Steakhouse-style butter-basting technique with garlic and rosemary.",
    "tags": [
      "👑 Premium",
      "🔥 Chef"
    ],
    "ingredients": [
      {
        "name": "Ribeye or striploin steak",
        "amount": "300 g"
      },
      {
        "name": "Butter",
        "amount": "35 g"
      },
      {
        "name": "Garlic + rosemary",
        "amount": "3 cloves"
      },
      {
        "name": "Sea salt + black pepper",
        "amount": "to taste"
      }
    ],
    "instructions": "1. Take the steak out of the fridge 30 min ahead and pat completely dry.\n2. Sear for 2.5 min per side.\n3. Add butter, garlic, and rosemary and baste continuously for 1 min.\n4. Rest for 6 min before slicing."
  },
  "proj_rec_038": {
    "title": "Sesame Teriyaki Chicken with Rice",
    "teaser": "Juicy glazed chicken that beats any takeout.",
    "tags": [
      "💪 Protein",
      "🇯🇵 Asian"
    ],
    "ingredients": [
      {
        "name": "Boneless chicken thighs",
        "amount": "400 g"
      },
      {
        "name": "Teriyaki sauce",
        "amount": "4 tbsp"
      },
      {
        "name": "Jasmine rice",
        "amount": "150 g"
      },
      {
        "name": "Sesame seeds + scallions",
        "amount": "15 g"
      }
    ],
    "instructions": "1. Sear the bite-sized chicken pieces over high heat for 6 min.\n2. Pour in the teriyaki sauce and caramelize for 2 min.\n3. Serve over hot jasmine rice garnished with sesame seeds and scallions."
  },
  "proj_rec_039": {
    "title": "Sweet & Sour Pineapple Chicken",
    "teaser": "Crispy chicken bites coated in a vibrant Chinese glaze.",
    "tags": [
      "🇨🇳 Asian",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Chicken breast",
        "amount": "400 g"
      },
      {
        "name": "Cornstarch",
        "amount": "3 tbsp"
      },
      {
        "name": "Bell pepper + pineapple",
        "amount": "250 g"
      },
      {
        "name": "Ketchup + vinegar + soy sauce",
        "amount": "5 tbsp"
      }
    ],
    "instructions": "1. Coat the chicken pieces in cornstarch and pan-fry until crisp.\n2. Simmer the sauce with bell pepper and pineapple for 3 min.\n3. Toss the crispy chicken in the glaze and serve with rice."
  },
  "proj_rec_040": {
    "title": "Classic Chicken Kyiv",
    "teaser": "Crispy golden breading hiding a burst of melted herb butter.",
    "tags": [
      "🇺🇦 Classic",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Chicken breast",
        "amount": "400 g"
      },
      {
        "name": "Butter + fresh dill",
        "amount": "60 g"
      },
      {
        "name": "Egg + flour + panko breadcrumbs",
        "amount": "for breading"
      }
    ],
    "instructions": "1. Freeze small logs of butter mixed with chopped dill.\n2. Pound the chicken breasts thin and roll tightly around the frozen herb butter.\n3. Double-bread in flour, egg, and panko, fry until golden, and finish in the oven for 10 min."
  },
  "proj_rec_041": {
    "title": "Classic Beef Stroganoff",
    "teaser": "Tender strips of beef simmered in a rich creamy mushroom sauce.",
    "tags": [
      "🔥 Hearty",
      "🍽️ Classic"
    ],
    "ingredients": [
      {
        "name": "Beef tenderloin",
        "amount": "450 g"
      },
      {
        "name": "Mushrooms + onion",
        "amount": "250 g"
      },
      {
        "name": "Sour cream or heavy cream",
        "amount": "200 g"
      },
      {
        "name": "Dijon mustard",
        "amount": "1 tsp"
      }
    ],
    "instructions": "1. Quickly sear the thin beef strips over high heat for 3 min.\n2. Sauté the onion and mushrooms, then stir in the sour cream and Dijon mustard.\n3. Return the beef to the sauce, simmer for 5 min, and serve with mashed potatoes."
  },
  "proj_rec_042": {
    "title": "Oven-Baked BBQ Pork Ribs",
    "teaser": "Fall-off-the-bone tender ribs glazed in smoky barbecue sauce.",
    "tags": [
      "🔥 BBQ",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Pork ribs",
        "amount": "1 kg"
      },
      {
        "name": "BBQ sauce",
        "amount": "150 g"
      },
      {
        "name": "Smoked paprika + garlic + honey",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Rub the ribs with spices, wrap tightly in foil, and bake at 160°C for 1.5 h.\n2. Unwrap, brush generously with BBQ sauce, and bake at 200°C for 15 min more."
  },
  "proj_rec_043": {
    "title": "Crispy Oven-Baked Buffalo Wings",
    "teaser": "The ultimate movie-night snack without deep frying.",
    "tags": [
      "🌶️ Spicy",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Chicken wings",
        "amount": "800 g"
      },
      {
        "name": "Baking powder + salt + paprika",
        "amount": "1 tbsp"
      },
      {
        "name": "Hot sauce + butter",
        "amount": "80 g"
      }
    ],
    "instructions": "1. Pat the wings dry and toss with baking powder, salt, and paprika.\n2. Bake at 210°C for 35 min until extra crispy.\n3. Toss in warm melted butter and hot sauce."
  },
  "proj_rec_044": {
    "title": "Fluffy Uzbek Plov",
    "teaser": "Fragrant rice infused with cumin, barberries, and tender meat.",
    "tags": [
      "🔥 Hearty",
      "📦 Lasts 3 days"
    ],
    "ingredients": [
      {
        "name": "Beef or pork",
        "amount": "600 g"
      },
      {
        "name": "Long-grain rice",
        "amount": "500 g"
      },
      {
        "name": "Carrot + onion",
        "amount": "500 g"
      },
      {
        "name": "Cumin + whole garlic head",
        "amount": "1 tbsp"
      }
    ],
    "instructions": "1. Brown the meat, sliced onion, and julienned carrots.\n2. Add water and cumin and simmer the zirvak base for 25 min.\n3. Spread rinsed rice evenly on top, nestle in whole garlic, cover, and steam over low heat for 25 min."
  },
  "proj_rec_045": {
    "title": "Baked Caprese Chicken Breast",
    "teaser": "Juicy chicken breast topped with tomatoes, mozzarella, and pesto.",
    "tags": [
      "💪 Protein",
      "🇮🇹 Italian"
    ],
    "ingredients": [
      {
        "name": "Chicken breast",
        "amount": "400 g"
      },
      {
        "name": "Mozzarella",
        "amount": "125 g"
      },
      {
        "name": "Tomato",
        "amount": "1 pc"
      },
      {
        "name": "Basil pesto",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Cut deep slits across the chicken breasts and brush with pesto.\n2. Tuck slices of tomato and mozzarella into the slits.\n3. Bake at 190°C for 22 min."
  },
  "proj_rec_046": {
    "title": "Sheet-Pan Roast Turkey with Vegetables",
    "teaser": "Minimal effort and cleanup — maximum nourishment.",
    "tags": [
      "💪 Fitness",
      "📦 Meal Prep"
    ],
    "ingredients": [
      {
        "name": "Turkey fillet",
        "amount": "500 g"
      },
      {
        "name": "Sweet potato + broccoli + bell pepper",
        "amount": "500 g"
      },
      {
        "name": "Olive oil + Italian herbs",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Cut the turkey and vegetables into even-sized pieces.\n2. Toss with olive oil and spices.\n3. Roast for 30 min at 195°C."
  },
  "proj_rec_047": {
    "title": "Homemade Meatballs in Tomato Sauce",
    "teaser": "Tender meatballs loved by the whole family.",
    "tags": [
      "💰 Budget",
      "🍲 Classic"
    ],
    "ingredients": [
      {
        "name": "Mixed ground meat",
        "amount": "500 g"
      },
      {
        "name": "Egg + breadcrumbs",
        "amount": "1 pc + 3 tbsp"
      },
      {
        "name": "Crushed tomatoes",
        "amount": "400 g"
      },
      {
        "name": "Garlic + basil",
        "amount": "2 cloves"
      }
    ],
    "instructions": "1. Shape the ground meat into balls and sear for 5 min.\n2. Pour in the tomato sauce with spices.\n3. Simmer covered for 15 min."
  },
  "proj_rec_048": {
    "title": "Indian Chicken Curry (Tikka Masala)",
    "teaser": "Fragrant, spiced creamy tomato sauce.",
    "tags": [
      "🇮🇳 Asian",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Chicken fillet",
        "amount": "500 g"
      },
      {
        "name": "Yogurt + garam masala",
        "amount": "100 g"
      },
      {
        "name": "Tomatoes + cream",
        "amount": "400 ml"
      },
      {
        "name": "Ginger + garlic",
        "amount": "20 g"
      }
    ],
    "instructions": "1. Marinate the chicken in yogurt with spices and sear until golden.\n2. Simmer tomatoes with garlic, ginger, and cream.\n3. Combine with the chicken and simmer for 10 min."
  },
  "proj_rec_049": {
    "title": "Baked Salmon with Honey-Mustard Glaze",
    "teaser": "Melts in your mouth and comes together in 15 minutes.",
    "tags": [
      "🐟 Omega-3",
      "⚡ 18 min"
    ],
    "ingredients": [
      {
        "name": "Salmon fillet",
        "amount": "350 g"
      },
      {
        "name": "Honey + Dijon mustard",
        "amount": "2 tbsp"
      },
      {
        "name": "Soy sauce + garlic",
        "amount": "1 tbsp"
      },
      {
        "name": "Lemon",
        "amount": "0.5 pc"
      }
    ],
    "instructions": "1. Mix the honey, mustard, soy sauce, and garlic.\n2. Brush over the salmon fillets.\n3. Bake for 14–15 min at 200°C."
  },
  "proj_rec_050": {
    "title": "Spanish Garlic Shrimp (Gambas al Ajillo)",
    "teaser": "Classic tapas appetizer ready in 8 minutes.",
    "tags": [
      "⚡ 10 min",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "King prawns",
        "amount": "350 g"
      },
      {
        "name": "Olive oil",
        "amount": "60 ml"
      },
      {
        "name": "Sliced garlic",
        "amount": "5 cloves"
      },
      {
        "name": "Chili flakes + parsley",
        "amount": "1 tsp"
      }
    ],
    "instructions": "1. Warm the olive oil with garlic and chili for 1 min.\n2. Add the shrimp and sear for 1.5 min per side.\n3. Sprinkle with parsley and serve with crusty baguette."
  },
  "proj_rec_051": {
    "title": "Baked Sea Bream with Lemon and Thyme",
    "teaser": "A Mediterranean classic with zero excess fat.",
    "tags": [
      "🐟 Fish",
      "💪 Fitness"
    ],
    "ingredients": [
      {
        "name": "Sea bream or sea bass",
        "amount": "2 pcs"
      },
      {
        "name": "Lemon",
        "amount": "1 pc"
      },
      {
        "name": "Thyme + rosemary",
        "amount": "4 sprigs"
      },
      {
        "name": "Olive oil",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Score the fish, season with salt, and brush with olive oil.\n2. Stuff with lemon slices and fresh herbs.\n3. Bake for 25 min at 195°C."
  },
  "proj_rec_052": {
    "title": "Sesame-Crusted Tuna Steak",
    "teaser": "Quick medium-rare sear in just 3 minutes.",
    "tags": [
      "👑 Premium",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Tuna steak",
        "amount": "300 g"
      },
      {
        "name": "White and black sesame seeds",
        "amount": "3 tbsp"
      },
      {
        "name": "Soy sauce + sesame oil",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Brush the tuna with soy sauce and coat in sesame seeds.\n2. Sear in a screaming-hot skillet for 60–90 sec per side.\n3. Slice thinly and serve with ponzu sauce."
  },
  "proj_rec_053": {
    "title": "Mussels in Creamy Garlic White Wine Sauce",
    "teaser": "Restaurant-quality Belgian classic in 15 minutes.",
    "tags": [
      "👑 Premium",
      "⚡ 15 min"
    ],
    "ingredients": [
      {
        "name": "Mussels (in shell or shelled)",
        "amount": "500 g"
      },
      {
        "name": "Heavy cream (20%)",
        "amount": "150 ml"
      },
      {
        "name": "Dry white wine or broth",
        "amount": "100 ml"
      },
      {
        "name": "Garlic + parsley + butter",
        "amount": "30 g"
      }
    ],
    "instructions": "1. Sauté the garlic in butter, pour in the wine, and reduce for 2 min.\n2. Add the mussels and steam covered for 4 min.\n3. Stir in the cream, top with parsley, and serve with baguette."
  },
  "proj_rec_054": {
    "title": "Crispy Cod Fish Tacos with Mango Sauce",
    "teaser": "Vibrant Mexican street food made at home.",
    "tags": [
      "🌮 Mexican",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Cod or hake fillet",
        "amount": "350 g"
      },
      {
        "name": "Small tortillas",
        "amount": "6 pcs"
      },
      {
        "name": "Red cabbage + lime",
        "amount": "150 g"
      },
      {
        "name": "Yogurt + chili + cilantro",
        "amount": "4 tbsp"
      }
    ],
    "instructions": "1. Pan-fry the spiced breaded fish for 5 min.\n2. Load onto warm tortillas with shredded cabbage and yogurt sauce.\n3. Finish with a squeeze of fresh lime juice."
  },
  "proj_rec_055": {
    "title": "Foil-Baked Mackerel with Mustard",
    "teaser": "Super budget-friendly and incredibly nourishing dinner.",
    "tags": [
      "💰 Budget",
      "🐟 Omega-3"
    ],
    "ingredients": [
      {
        "name": "Fresh-frozen mackerel",
        "amount": "1 pc"
      },
      {
        "name": "Whole-grain mustard + lemon",
        "amount": "2 tbsp"
      },
      {
        "name": "Sliced onion",
        "amount": "1 pc"
      }
    ],
    "instructions": "1. Slice or keep the mackerel whole and coat with mustard.\n2. Place on a bed of onion rings in foil.\n3. Bake for 25 min at 190°C."
  },
  "proj_rec_056": {
    "title": "Salmon & Avocado Poke Bowl",
    "teaser": "Trendy Hawaiian bowl at half the delivery price.",
    "tags": [
      "🥑 Fitness",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Lightly salted salmon",
        "amount": "200 g"
      },
      {
        "name": "Sushi rice",
        "amount": "150 g"
      },
      {
        "name": "Avocado + cucumber + edamame",
        "amount": "200 g"
      },
      {
        "name": "Soy sauce + sriracha mayo",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Cook the rice and season with rice vinegar.\n2. Arrange cubed salmon, avocado, cucumber, and edamame in a bowl.\n3. Drizzle with sauce and garnish with nori and sesame seeds."
  },
  "proj_rec_057": {
    "title": "Steamed or Pan-Seared Salmon & Hake Patties",
    "teaser": "Tender, boneless fish cakes.",
    "tags": [
      "💪 Protein",
      "🍽️ Family"
    ],
    "ingredients": [
      {
        "name": "Mixed fish fillets",
        "amount": "500 g"
      },
      {
        "name": "Egg",
        "amount": "1 pc"
      },
      {
        "name": "Onion + dill",
        "amount": "80 g"
      },
      {
        "name": "Breadcrumbs",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Finely chop the fish by hand with a knife (not in a blender!).\n2. Mix with egg, onion, dill, and breadcrumbs.\n3. Pan-fry for 4 min per side."
  },
  "proj_rec_058": {
    "title": "Grilled Calamari with Lemon and Garlic",
    "teaser": "Tender and never rubbery — the secret is a 2-minute sear.",
    "tags": [
      "⚡ 12 min",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Cleaned squid tubes",
        "amount": "400 g"
      },
      {
        "name": "Olive oil + garlic",
        "amount": "2 tbsp"
      },
      {
        "name": "Lemon + parsley",
        "amount": "1 pc"
      }
    ],
    "instructions": "1. Marinate the calamari rings in garlic oil for 5 min.\n2. Sear in a very hot pan for exactly 2 min.\n3. Drizzle with lemon juice and serve immediately."
  },
  "proj_rec_059": {
    "title": "Modern Dressed Herring Roll (Shuba)",
    "teaser": "A beloved festive classic in a neat, modern roll.",
    "tags": [
      "🇺🇦 Classic",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Herring fillet",
        "amount": "250 g"
      },
      {
        "name": "Boiled beet + carrot + potato",
        "amount": "600 g"
      },
      {
        "name": "Hard-boiled eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Yogurt mayonnaise",
        "amount": "100 g"
      }
    ],
    "instructions": "1. Grate the cooked vegetables.\n2. Layer on plastic wrap (beets on the bottom), spreading sauce between layers.\n3. Roll tightly into a log and chill for 1 h."
  },
  "proj_rec_060": {
    "title": "Salmon and Spinach Puff Pastry Pie",
    "teaser": "A showstopping dish for guests in 35 minutes.",
    "tags": [
      "🥧 Pastry",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Puff pastry",
        "amount": "400 g"
      },
      {
        "name": "Salmon fillet",
        "amount": "300 g"
      },
      {
        "name": "Spinach + cream cheese",
        "amount": "200 g"
      },
      {
        "name": "Egg (for egg wash)",
        "amount": "1 pc"
      }
    ],
    "instructions": "1. Wilt the spinach and mix it with cream cheese.\n2. Layer the salmon and spinach onto the pastry, then top with a second sheet.\n3. Bake for 25 min at 200°C."
  },
  "proj_rec_061": {
    "title": "Teriyaki Chicken Power Bowl",
    "teaser": "A balanced 45 g protein lunch faster than delivery.",
    "tags": [
      "💪 Fitness",
      "🔥 45 g protein"
    ],
    "ingredients": [
      {
        "name": "Chicken fillet",
        "amount": "300 g"
      },
      {
        "name": "Basmati rice",
        "amount": "140 g"
      },
      {
        "name": "Teriyaki sauce",
        "amount": "3 tbsp"
      },
      {
        "name": "Cucumber + avocado",
        "amount": "1.5 pcs"
      }
    ],
    "instructions": "1. Cook the basmati rice.\n2. Sear the chicken and caramelize in teriyaki sauce.\n3. Assemble the bowl with fresh veggies and sesame seeds."
  },
  "proj_rec_062": {
    "title": "Chicken Caesar Salad with Homemade Dressing",
    "teaser": "Crisp romaine, juicy chicken, and authentic dressing.",
    "tags": [
      "🔥 Hit",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Romaine or iceberg lettuce",
        "amount": "150 g"
      },
      {
        "name": "Grilled chicken fillet",
        "amount": "250 g"
      },
      {
        "name": "Parmesan + croutons",
        "amount": "60 g"
      },
      {
        "name": "Yogurt + mustard + garlic + lemon",
        "amount": "for dressing"
      }
    ],
    "instructions": "1. Sear the chicken fillet and slice thinly.\n2. Whisk together the dressing ingredients.\n3. Toss lettuce with chicken, cherry tomatoes, croutons, dressing, and Parmesan."
  },
  "proj_rec_063": {
    "title": "Greek Salad with Oregano Dressing",
    "teaser": "Fresh Mediterranean classic in 10 minutes.",
    "tags": [
      "⚡ 10 min",
      "🌱 Vegetarian"
    ],
    "ingredients": [
      {
        "name": "Tomatoes + cucumber + bell pepper",
        "amount": "400 g"
      },
      {
        "name": "Feta cheese",
        "amount": "120 g"
      },
      {
        "name": "Kalamata olives + red onion",
        "amount": "80 g"
      },
      {
        "name": "Olive oil + oregano + lemon",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Chop the vegetables into chunky pieces.\n2. Add olives, red onion, and cubed feta.\n3. Drizzle with olive oil, lemon juice, and dried oregano."
  },
  "proj_rec_064": {
    "title": "Warm Steak & Roasted Pepper Salad",
    "teaser": "A hearty, restaurant-style dinner salad.",
    "tags": [
      "👑 Premium",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Veal tenderloin",
        "amount": "250 g"
      },
      {
        "name": "Mixed salad greens",
        "amount": "100 g"
      },
      {
        "name": "Sweet bell pepper + cherry tomatoes",
        "amount": "200 g"
      },
      {
        "name": "Balsamic glaze + mustard",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Quickly sear the veal slices for 3 min.\n2. Char the bell pepper on a grill pan.\n3. Arrange everything over mixed greens and drizzle with honey-mustard dressing."
  },
  "proj_rec_065": {
    "title": "Quinoa, Avocado & Chickpea Salad",
    "teaser": "A superfood bowl for steady energy without heaviness.",
    "tags": [
      "🌱 Vegan",
      "💪 Fitness"
    ],
    "ingredients": [
      {
        "name": "Quinoa",
        "amount": "100 g"
      },
      {
        "name": "Cooked chickpeas",
        "amount": "150 g"
      },
      {
        "name": "Avocado + cucumber + spinach",
        "amount": "200 g"
      },
      {
        "name": "Tahini + lemon juice",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Simmer quinoa for 15 min.\n2. Toss with chickpeas, spinach, and chopped vegetables.\n3. Dress with a blend of tahini and lemon juice."
  },
  "proj_rec_066": {
    "title": "Caprese Salad with Pesto & Balsamic Glaze",
    "teaser": "Italian elegance in just 5 minutes.",
    "tags": [
      "⚡ 5 min",
      "🇮🇹 Italian"
    ],
    "ingredients": [
      {
        "name": "Ripe tomatoes",
        "amount": "250 g"
      },
      {
        "name": "Fresh mozzarella ball",
        "amount": "125 g"
      },
      {
        "name": "Fresh basil + pesto",
        "amount": "2 tbsp"
      },
      {
        "name": "Balsamic glaze",
        "amount": "1 tbsp"
      }
    ],
    "instructions": "1. Slice the tomatoes and mozzarella into rounds.\n2. Alternate on a plate and finish with pesto, fresh basil leaves, and balsamic glaze."
  },
  "proj_rec_067": {
    "title": "Niçoise Salad with Tuna and Green Beans",
    "teaser": "A complete French lunch in one bowl.",
    "tags": [
      "🇫🇷 Bistro",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Canned tuna in water",
        "amount": "180 g"
      },
      {
        "name": "Hard-boiled eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Green beans + baby potatoes",
        "amount": "250 g"
      },
      {
        "name": "Olives + cherry tomatoes",
        "amount": "100 g"
      }
    ],
    "instructions": "1. Boil the baby potatoes and blanch green beans for 3 min.\n2. Arrange over salad greens with tuna, eggs, cherry tomatoes, and olives.\n3. Dress with Dijon vinaigrette."
  },
  "proj_rec_068": {
    "title": "Asian Crispy Smashed Cucumber Salad",
    "teaser": "Spicy garlic appetizer in 7 minutes.",
    "tags": [
      "⚡ 10 min",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Fresh cucumbers",
        "amount": "350 g"
      },
      {
        "name": "Garlic + cilantro",
        "amount": "20 g"
      },
      {
        "name": "Soy sauce + rice vinegar + sesame oil",
        "amount": "3 tbsp"
      },
      {
        "name": "Peanuts",
        "amount": "20 g"
      }
    ],
    "instructions": "1. Smash the cucumbers with the flat side of a knife and chop.\n2. Toss with minced garlic, dressing, cilantro, and peanuts."
  },
  "proj_rec_069": {
    "title": "Roasted Beet, Goat Cheese & Arugula Salad",
    "teaser": "The ideal balance of sweet, salty, and nutty.",
    "tags": [
      "🥗 Gourmet",
      "🌱 Vegetarian"
    ],
    "ingredients": [
      {
        "name": "Roasted beets",
        "amount": "250 g"
      },
      {
        "name": "Goat cheese or feta",
        "amount": "100 g"
      },
      {
        "name": "Arugula",
        "amount": "70 g"
      },
      {
        "name": "Walnuts + honey + olive oil",
        "amount": "40 g"
      }
    ],
    "instructions": "1. Cut the beets into wedges and arrange over arugula.\n2. Top with crumbled cheese and toasted walnuts.\n3. Drizzle with honey-olive oil dressing."
  },
  "proj_rec_070": {
    "title": "Shrimp, Mango & Avocado Salad",
    "teaser": "Tropical freshness at a restaurant level.",
    "tags": [
      "🦐 Seafood",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Peeled shrimp",
        "amount": "200 g"
      },
      {
        "name": "Ripe mango",
        "amount": "0.5 pc"
      },
      {
        "name": "Avocado + arugula",
        "amount": "150 g"
      },
      {
        "name": "Lime + olive oil + honey",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Sear the shrimp for 2 min.\n2. Dice the mango and avocado and place over arugula.\n3. Add the shrimp and drizzle with lime dressing."
  },
  "proj_rec_071": {
    "title": "Crispy American Coleslaw",
    "teaser": "The ideal side for meats and burgers in 10 min.",
    "tags": [
      "💰 Budget",
      "⚡ 10 min"
    ],
    "ingredients": [
      {
        "name": "Green + red cabbage",
        "amount": "350 g"
      },
      {
        "name": "Carrot",
        "amount": "1 pc"
      },
      {
        "name": "Greek yogurt + mustard + apple cider vinegar",
        "amount": "4 tbsp"
      }
    ],
    "instructions": "1. Thinly shred the cabbage and grate the carrot.\n2. Whisk yogurt, mustard, vinegar, and a pinch of sugar.\n3. Toss the slaw and let sit for 10 min."
  },
  "proj_rec_072": {
    "title": "Bulgur Tabbouleh with Parsley & Mint",
    "teaser": "Refreshing Lebanese salad bursting with lemon aroma.",
    "tags": [
      "🌱 Vegan",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Fine bulgur",
        "amount": "100 g"
      },
      {
        "name": "Parsley + mint",
        "amount": "2 bunches"
      },
      {
        "name": "Tomatoes + cucumber",
        "amount": "250 g"
      },
      {
        "name": "Lemon juice + olive oil",
        "amount": "4 tbsp"
      }
    ],
    "instructions": "1. Soak the bulgur in boiling water for 12 min.\n2. Finely chop the herbs and vegetables.\n3. Toss everything together with lemon juice and olive oil."
  },
  "proj_rec_073": {
    "title": "Crispy Homemade Shawarma Wrap",
    "teaser": "Twice the filling and zero excess grease.",
    "tags": [
      "💰 Budget",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Thin lavash flatbread",
        "amount": "2 sheets"
      },
      {
        "name": "Chicken thigh",
        "amount": "250 g"
      },
      {
        "name": "Cabbage + cucumber + tomato",
        "amount": "150 g"
      },
      {
        "name": "Yogurt + garlic + dill + cheese",
        "amount": "4 tbsp"
      }
    ],
    "instructions": "1. Pan-fry the chicken with spices.\n2. Spread garlic yogurt sauce on lavash, add veggies, chicken, and cheese.\n3. Roll tightly and toast in a dry skillet for 1.5 min per side."
  },
  "proj_rec_074": {
    "title": "15-Minute Skillet Pizza Margherita",
    "teaser": "No oven and no lengthy dough proofing required.",
    "tags": [
      "⚡ 15 min",
      "🇮🇹 Italian"
    ],
    "ingredients": [
      {
        "name": "Yogurt + flour + baking powder",
        "amount": "for dough"
      },
      {
        "name": "Tomato sauce",
        "amount": "3 tbsp"
      },
      {
        "name": "Mozzarella",
        "amount": "120 g"
      },
      {
        "name": "Fresh basil",
        "amount": "10 leaves"
      }
    ],
    "instructions": "1. Knead a quick dough and roll it out to fit your skillet.\n2. Cook one side for 3 min, flip, and top with sauce and mozzarella.\n3. Cover with a lid for 5 min until the cheese melts."
  },
  "proj_rec_075": {
    "title": "Chicken, Cheese & Corn Quesadilla",
    "teaser": "Crispy Mexican folded flatbread in 12 minutes.",
    "tags": [
      "🌮 Mexican",
      "⚡ 12 min"
    ],
    "ingredients": [
      {
        "name": "Tortillas",
        "amount": "2 pcs"
      },
      {
        "name": "Boiled or pan-seared chicken",
        "amount": "150 g"
      },
      {
        "name": "Cheddar cheese + sweet corn",
        "amount": "120 g"
      },
      {
        "name": "Sour cream + salsa",
        "amount": "for serving"
      }
    ],
    "instructions": "1. Layer filling on half of each tortilla and fold over.\n2. Cook in a dry skillet for 2 min per side.\n3. Slice into triangles and serve with sour cream and salsa."
  },
  "proj_rec_076": {
    "title": "Adjarian Khachapuri (Cheese & Egg Bread Boat)",
    "teaser": "Stretchy sulguni cheese with a runny egg yolk inside.",
    "tags": [
      "🇬🇪 Georgian",
      "🧀 Cheesy"
    ],
    "ingredients": [
      {
        "name": "Yeast dough",
        "amount": "350 g"
      },
      {
        "name": "Sulguni + Imeretian cheese",
        "amount": "250 g"
      },
      {
        "name": "Egg yolks",
        "amount": "2 pcs"
      },
      {
        "name": "Butter",
        "amount": "30 g"
      }
    ],
    "instructions": "1. Shape the dough into boats and fill with grated cheese.\n2. Bake for 15 min at 220°C.\n3. Drop an egg yolk and pat of butter into the center, then bake 2 min more."
  },
  "proj_rec_077": {
    "title": "3-Ingredient Homemade Skillet Lavash",
    "teaser": "Thin, pliable, and costs pennies.",
    "tags": [
      "💰 Budget",
      "🌱 Vegan"
    ],
    "ingredients": [
      {
        "name": "Flour",
        "amount": "300 g"
      },
      {
        "name": "Boiling water",
        "amount": "160 ml"
      },
      {
        "name": "Oil + salt",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Knead a hot-water dough and let it rest for 15 min.\n2. Roll into paper-thin rounds.\n3. Cook on a dry, hot skillet for 30 sec per side."
  },
  "proj_rec_078": {
    "title": "Crispy Falafel Pita with Hummus",
    "teaser": "Fragrant chickpea fritters with Middle Eastern spices.",
    "tags": [
      "🌱 Vegan",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Chickpeas (soaked overnight)",
        "amount": "250 g"
      },
      {
        "name": "Parsley + cilantro + garlic",
        "amount": "1 bunch"
      },
      {
        "name": "Cumin + coriander",
        "amount": "2 tsp"
      },
      {
        "name": "Pita + veggies + hummus",
        "amount": "3 pcs"
      }
    ],
    "instructions": "1. Pulse the raw soaked chickpeas with herbs and spices.\n2. Form into balls and fry or bake for 20 min.\n3. Serve in warm pita pockets with hummus and fresh veggies."
  },
  "proj_rec_079": {
    "title": "Rosemary & Sea Salt Focaccia",
    "teaser": "Airy Italian bread with a golden, crisp crust.",
    "tags": [
      "🇮🇹 Italian",
      "🍞 Baking"
    ],
    "ingredients": [
      {
        "name": "Flour",
        "amount": "400 g"
      },
      {
        "name": "Warm water + instant yeast",
        "amount": "280 ml + 7 g"
      },
      {
        "name": "Olive oil",
        "amount": "50 ml"
      },
      {
        "name": "Rosemary + sea salt",
        "amount": "to taste"
      }
    ],
    "instructions": "1. Knead a soft dough and let rise for 40 min.\n2. Stretch into a pan, dimple with your fingers, and drizzle with olive oil and rosemary.\n3. Bake for 20 min at 220°C."
  },
  "proj_rec_080": {
    "title": "Quiche Lorraine with Chicken, Broccoli & Cheese",
    "teaser": "French savory tart with a silky custard filling.",
    "tags": [
      "🇫🇷 Bistro",
      "🥧 Pastry"
    ],
    "ingredients": [
      {
        "name": "Shortcrust pastry (base)",
        "amount": "250 g"
      },
      {
        "name": "Chicken + broccoli",
        "amount": "350 g"
      },
      {
        "name": "Eggs + heavy cream",
        "amount": "3 pcs + 200 ml"
      },
      {
        "name": "Hard cheese",
        "amount": "120 g"
      }
    ],
    "instructions": "1. Press pastry into a tart pan and blind-bake for 10 min.\n2. Add chicken and broccoli, then pour over the egg-cream mixture and cheese.\n3. Bake for 30 min at 180°C."
  },
  "proj_rec_081": {
    "title": "New York Hot Dog with Caramelized Onions",
    "teaser": "Gourmet street food ready in 12 minutes.",
    "tags": [
      "⚡ 12 min",
      "🌭 Street Food"
    ],
    "ingredients": [
      {
        "name": "Hot dog buns",
        "amount": "2 pcs"
      },
      {
        "name": "Quality sausages",
        "amount": "2 pcs"
      },
      {
        "name": "Caramelized onions + pickles",
        "amount": "80 g"
      },
      {
        "name": "Mustard + ketchup",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Grill or pan-sear the sausages and warm the buns.\n2. Load up with caramelized onions, sausages, pickles, and condiments."
  },
  "proj_rec_082": {
    "title": "Crispy Bubbly Chebureki Meat Turnovers",
    "teaser": "The secret to flaky hot-water pastry and juicy meat filling.",
    "tags": [
      "🔥 Hit",
      "🥟 Pastry"
    ],
    "ingredients": [
      {
        "name": "Flour + boiling water + oil",
        "amount": "for dough"
      },
      {
        "name": "Ground meat + onion + 50 ml water",
        "amount": "350 g"
      },
      {
        "name": "Salt + black pepper",
        "amount": "to taste"
      }
    ],
    "instructions": "1. Knead hot-water dough and roll into thin rounds.\n2. Spoon in juicy meat filling mixed with water and seal the edges tightly.\n3. Fry in hot oil for 2 min per side until golden and blistered."
  },
  "proj_rec_083": {
    "title": "Triple-Decker Club Sandwich",
    "teaser": "Crispy toast stacked with chicken, bacon, veggies, and sauce.",
    "tags": [
      "🥪 Street Food",
      "⚡ 15 min"
    ],
    "ingredients": [
      {
        "name": "Sandwich bread",
        "amount": "6 slices"
      },
      {
        "name": "Chicken fillet + bacon",
        "amount": "200 g"
      },
      {
        "name": "Lettuce + tomato + cheese",
        "amount": "120 g"
      },
      {
        "name": "Honey-mustard sauce",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Toast the bread slices.\n2. Stack three layers with chicken, bacon, veggies, and sauce.\n3. Secure with toothpicks and slice diagonally."
  },
  "proj_rec_084": {
    "title": "Panko-Crusted Mozzarella Sticks",
    "teaser": "The ultimate hot appetizer with an epic cheese pull.",
    "tags": [
      "🧀 Cheesy",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Low-moisture mozzarella",
        "amount": "200 g"
      },
      {
        "name": "Egg + flour + panko breadcrumbs",
        "amount": "for breading"
      },
      {
        "name": "Berry or garlic dipping sauce",
        "amount": "for serving"
      }
    ],
    "instructions": "1. Cut cheese into sticks and freeze for 15 min.\n2. Double-coat in flour, egg, and panko breadcrumbs.\n3. Fry for 1.5 min until golden brown."
  },
  "proj_rec_085": {
    "title": "15-Minute Classic Tiramisu",
    "teaser": "Authentic Italian no-bake dessert.",
    "tags": [
      "🇮🇹 Italian",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Mascarpone cheese",
        "amount": "250 g"
      },
      {
        "name": "Ladyfinger cookies (Savoiardi)",
        "amount": "200 g"
      },
      {
        "name": "Strong espresso",
        "amount": "200 ml"
      },
      {
        "name": "Heavy cream (33%) + powdered sugar + cocoa",
        "amount": "150 ml"
      }
    ],
    "instructions": "1. Whip the cream with powdered sugar and gently fold in mascarpone.\n2. Quickly dip ladyfingers in cooled espresso and layer with cream.\n3. Chill for 3 h and dust with cocoa powder."
  },
  "proj_rec_086": {
    "title": "Basque Burnt Cheesecake (San Sebastián)",
    "teaser": "The simplest and creamiest cheesecake in the world.",
    "tags": [
      "👑 Premium",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Philadelphia cream cheese",
        "amount": "500 g"
      },
      {
        "name": "Heavy cream (33%)",
        "amount": "250 ml"
      },
      {
        "name": "Eggs",
        "amount": "3 pcs"
      },
      {
        "name": "Sugar + cornstarch",
        "amount": "140 g + 1 tbsp"
      }
    ],
    "instructions": "1. Blend cream cheese, sugar, eggs, cream, and cornstarch until silky smooth.\n2. Pour into a parchment-lined pan.\n3. Bake for 30 min at 220°C until deeply caramelized on top, then chill overnight."
  },
  "proj_rec_087": {
    "title": "Molten Chocolate Lava Cake (Fondant)",
    "teaser": "A restaurant-worthy dessert that bakes in exactly 10 minutes.",
    "tags": [
      "🍫 Chocolate",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "70% dark chocolate",
        "amount": "100 g"
      },
      {
        "name": "Butter",
        "amount": "60 g"
      },
      {
        "name": "Eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Sugar + flour",
        "amount": "50 g + 40 g"
      }
    ],
    "instructions": "1. Melt the chocolate and butter together.\n2. Whisk eggs with sugar, then fold in chocolate and flour.\n3. Bake in greased ramekins for exactly 9–10 min at 200°C."
  },
  "proj_rec_088": {
    "title": "Fudgy Cherry & Walnut Brownies",
    "teaser": "Rich chocolate indulgence paired with tart cherries.",
    "tags": [
      "🍫 Chocolate",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Dark chocolate",
        "amount": "180 g"
      },
      {
        "name": "Butter",
        "amount": "120 g"
      },
      {
        "name": "Eggs + sugar",
        "amount": "3 pcs + 150 g"
      },
      {
        "name": "Flour + cocoa + cherries",
        "amount": "100 g + 150 g"
      }
    ],
    "instructions": "1. Melt the chocolate and butter together.\n2. Fold in eggs with sugar, flour, cocoa, and cherries.\n3. Bake for 22–25 min at 180°C (the center should stay fudgy)."
  },
  "proj_rec_089": {
    "title": "Vanilla Panna Cotta with Berry Coulis",
    "teaser": "Silky cream dessert taking just 10 minutes of active prep.",
    "tags": [
      "🇮🇹 Italian",
      "⚡ 15 min"
    ],
    "ingredients": [
      {
        "name": "Cream (20–30%)",
        "amount": "400 ml"
      },
      {
        "name": "Sugar + vanilla",
        "amount": "50 g"
      },
      {
        "name": "Gelatin",
        "amount": "8 g"
      },
      {
        "name": "Berries + sugar (for sauce)",
        "amount": "150 g"
      }
    ],
    "instructions": "1. Bloom the gelatin in water.\n2. Heat cream with sugar and vanilla (do not boil!), then dissolve gelatin.\n3. Pour into ramekins, chill for 3 h, and top with berry coulis."
  },
  "proj_rec_090": {
    "title": "Dark Chocolate Banana Bread",
    "teaser": "The ultimate way to use up ripe bananas.",
    "tags": [
      "💰 Budget",
      "🍌 Baking"
    ],
    "ingredients": [
      {
        "name": "Ripe bananas",
        "amount": "3 pcs"
      },
      {
        "name": "Eggs + butter",
        "amount": "2 pcs + 80 g"
      },
      {
        "name": "Flour + baking powder",
        "amount": "200 g"
      },
      {
        "name": "Chocolate chips + cinnamon",
        "amount": "70 g"
      }
    ],
    "instructions": "1. Mash the bananas with a fork and mix in eggs and melted butter.\n2. Fold in flour, baking powder, and chocolate chips.\n3. Bake for 45 min at 180°C."
  },
  "proj_rec_091": {
    "title": "2-Ingredient Homemade Ice Cream [Banana + Cocoa]",
    "teaser": "A wholesome sugar-free dessert ready in 5 minutes.",
    "tags": [
      "⚡ 5 min",
      "🌱 Vegan"
    ],
    "ingredients": [
      {
        "name": "Frozen bananas",
        "amount": "2 pcs"
      },
      {
        "name": "Cocoa powder",
        "amount": "2 tbsp"
      },
      {
        "name": "Peanut butter [optional]",
        "amount": "1 tbsp"
      }
    ],
    "instructions": "1. Blend the frozen banana chunks with cocoa powder until creamy and smooth like soft-serve ice cream.\n2. Serve immediately with berries or chopped nuts."
  },
  "proj_rec_092": {
    "title": "Puff Pastry Apple Strudel",
    "teaser": "A flaky, crisp Viennese dessert for coffee in 30 min.",
    "tags": [
      "🥧 Baking",
      "🍎 Seasonal"
    ],
    "ingredients": [
      {
        "name": "Puff pastry",
        "amount": "250 g"
      },
      {
        "name": "Apples + raisins + walnuts",
        "amount": "400 g"
      },
      {
        "name": "Sugar + cinnamon",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Roll out the puff pastry thinly and spread the sliced apples tossed with sugar, cinnamon, raisins, and nuts.\n2. Roll up tightly into a log and brush with beaten egg.\n3. Bake for 25 min at 190°C."
  },
  "proj_rec_093": {
    "title": "Café-Style Oat Milk Matcha Latte",
    "teaser": "Smooth 4-hour focus with zero coffee crash.",
    "tags": [
      "🍵 Drink",
      "⚡ 5 min"
    ],
    "ingredients": [
      {
        "name": "Ceremonial matcha powder",
        "amount": "2 g"
      },
      {
        "name": "Hot water (80°C)",
        "amount": "50 ml"
      },
      {
        "name": "Oat or coconut milk",
        "amount": "200 ml"
      },
      {
        "name": "Agave syrup or honey",
        "amount": "1 tsp"
      }
    ],
    "instructions": "1. Whisk the matcha with 80°C water until frothy.\n2. Froth warm or cold oat milk.\n3. Combine in a glass over ice or serve hot."
  },
  "proj_rec_094": {
    "title": "Homemade Salted Caramel Iced Latte",
    "teaser": "5 times cheaper than a coffee shop every morning.",
    "tags": [
      "☕ Coffee",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Double espresso",
        "amount": "60 ml"
      },
      {
        "name": "Cold milk",
        "amount": "180 ml"
      },
      {
        "name": "Salted caramel",
        "amount": "1.5 tbsp"
      },
      {
        "name": "Ice",
        "amount": "1 cup"
      }
    ],
    "instructions": "1. Drizzle salted caramel along the inside of the glass and add ice.\n2. Pour in the cold milk.\n3. Slowly pour the espresso on top for clean layered swirls."
  },
  "proj_rec_095": {
    "title": "Carrot Cake with Cream Cheese Frosting [Mini Version]",
    "teaser": "Spiced, moist sponge cake with walnuts and silky cream cheese frosting.",
    "tags": [
      "🍰 Dessert",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Grated carrots",
        "amount": "200 g"
      },
      {
        "name": "Eggs + oil + sugar",
        "amount": "2 pcs + 100 ml + 120 g"
      },
      {
        "name": "Flour + cinnamon + walnuts",
        "amount": "180 g"
      },
      {
        "name": "Cream cheese + powdered sugar",
        "amount": "200 g"
      }
    ],
    "instructions": "1. Mix all the batter ingredients together and bake for 30 min at 180°C.\n2. Let cool completely, then spread with cream cheese whipped with powdered sugar."
  },
  "proj_rec_096": {
    "title": "No-Bake Protein Energy Bites",
    "teaser": "The ideal snack for work or pre-workout fuel.",
    "tags": [
      "💪 Fitness",
      "📦 Make-Ahead"
    ],
    "ingredients": [
      {
        "name": "Pitted dates",
        "amount": "150 g"
      },
      {
        "name": "Rolled oats + peanut butter",
        "amount": "100 g + 3 tbsp"
      },
      {
        "name": "Cocoa powder + shredded coconut",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Blend everything in a food processor until a sticky dough forms.\n2. Roll into bite-sized balls and coat in cocoa powder or shredded coconut.\n3. Store in the fridge for up to 7 days."
  },
  "proj_rec_097": {
    "title": "Thai-Style Shrimp Fried Rice [Khao Pad]",
    "teaser": "The best way to turn yesterday's rice into a masterpiece in 10 min.",
    "tags": [
      "⚡ 12 min",
      "🇹🇭 Asia"
    ],
    "ingredients": [
      {
        "name": "Cooked chilled rice",
        "amount": "300 g"
      },
      {
        "name": "Shrimp or chicken",
        "amount": "200 g"
      },
      {
        "name": "Eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Soy sauce + lime + green onions",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Sear the shrimp and scramble the eggs over high heat.\n2. Add the cold rice and soy sauce, tossing vigorously for 4 min.\n3. Serve with a fresh lime wedge."
  },
  "proj_rec_098": {
    "title": "25-Minute Coconut Chickpea Curry",
    "teaser": "Restaurant-quality Asian flavors that keep perfectly for 3 days.",
    "tags": [
      "🌱 Vegan",
      "📦 Meal Prep"
    ],
    "ingredients": [
      {
        "name": "Cooked chickpeas",
        "amount": "400 g"
      },
      {
        "name": "Coconut milk",
        "amount": "400 ml"
      },
      {
        "name": "Curry paste + tomato paste",
        "amount": "4 tbsp"
      },
      {
        "name": "Spinach",
        "amount": "60 g"
      }
    ],
    "instructions": "1. Sauté onion, garlic, and curry paste until fragrant.\n2. Add chickpeas, tomato paste, and coconut milk, then simmer for 15 min.\n3. Stir in spinach until wilted and serve over rice."
  },
  "proj_rec_099": {
    "title": "Mexican-Style Burrito Bowl",
    "teaser": "Rice, black beans, sweet corn, guacamole, and spiced chicken.",
    "tags": [
      "🇲🇽 Mexico",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Chicken breast with taco seasoning",
        "amount": "250 g"
      },
      {
        "name": "Rice + black beans + corn",
        "amount": "300 g"
      },
      {
        "name": "Avocado + tomato + lime",
        "amount": "150 g"
      }
    ],
    "instructions": "1. Pan-sear the spiced chicken until golden and cooked through.\n2. Arrange rice, black beans, corn, sliced chicken, and fresh guacamole in a bowl."
  },
  "proj_rec_100": {
    "title": "Japanese Oyakodon [Chicken & Egg Rice Bowl]",
    "teaser": "Comforting Japanese home cooking in just 15 minutes.",
    "tags": [
      "🇯🇵 Asia",
      "⚡ 15 min"
    ],
    "ingredients": [
      {
        "name": "Boneless chicken thigh",
        "amount": "250 g"
      },
      {
        "name": "Eggs",
        "amount": "3 pcs"
      },
      {
        "name": "Onion + soy sauce + dashi broth",
        "amount": "150 ml"
      },
      {
        "name": "Hot steamed rice",
        "amount": "2 servings"
      }
    ],
    "instructions": "1. Simmer sliced onion and chicken in the soy-broth sauce for 6 min.\n2. Pour in lightly beaten eggs, cover, and cook for 2 min until just set.\n3. Slide gently over hot steamed rice."
  },
  "proj_rec_101": {
    "title": "Korean Kimchi Fried Rice with Fried Egg",
    "teaser": "Bold, spicy fermented flavor ready in 10 minutes.",
    "tags": [
      "🇰🇷 Asia",
      "🌶️ Spicy"
    ],
    "ingredients": [
      {
        "name": "Chilled cooked rice",
        "amount": "300 g"
      },
      {
        "name": "Chopped kimchi",
        "amount": "150 g"
      },
      {
        "name": "Eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Sesame oil + nori",
        "amount": "1 tbsp"
      }
    ],
    "instructions": "1. Stir-fry kimchi for 2 min, add the cold rice and kimchi juice, and fry for 4 min.\n2. Top with a runny fried egg and crumbled nori."
  },
  "proj_rec_102": {
    "title": "Skillet Seafood Paella",
    "teaser": "Aromatic Spanish saffron rice loaded with seafood.",
    "tags": [
      "🇪🇸 Spain",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Paella rice",
        "amount": "300 g"
      },
      {
        "name": "Mixed seafood",
        "amount": "400 g"
      },
      {
        "name": "Tomato + bell pepper + peas",
        "amount": "250 g"
      },
      {
        "name": "Saffron or turmeric + broth",
        "amount": "800 ml"
      }
    ],
    "instructions": "1. Sauté the vegetables and rice with saffron.\n2. Pour in the broth and simmer undisturbed for 18 min.\n3. Arrange seafood and peas on top during the last 5 min."
  },
  "proj_rec_103": {
    "title": "Classic Roasted Garlic & Olive Oil Hummus",
    "teaser": "Creamy Middle Eastern dip at a third of the store-bought price.",
    "tags": [
      "🌱 Vegan",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Cooked chickpeas",
        "amount": "300 g"
      },
      {
        "name": "Tahini paste",
        "amount": "3 tbsp"
      },
      {
        "name": "Lemon juice + olive oil",
        "amount": "4 tbsp"
      },
      {
        "name": "Garlic + cumin",
        "amount": "2 cloves"
      }
    ],
    "instructions": "1. Blend chickpeas with tahini, lemon juice, garlic, cumin, and 4 tbsp ice-cold water until ultra-smooth.\n2. Drizzle with olive oil and dust with paprika."
  },
  "proj_rec_104": {
    "title": "Pan-Fried Gyoza [Japanese Dumplings]",
    "teaser": "Crispy golden bottoms and juicy steamed filling.",
    "tags": [
      "🇯🇵 Asia",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Gyoza wrappers or frozen gyoza",
        "amount": "16 pcs"
      },
      {
        "name": "Ground meat + cabbage + ginger + garlic",
        "amount": "300 g"
      },
      {
        "name": "Soy sauce + rice vinegar",
        "amount": "for dipping"
      }
    ],
    "instructions": "1. Pan-fry gyoza in a little oil for 2 min until golden brown underneath.\n2. Pour in 60 ml water and cover with a lid for 5 min to steam.\n3. Uncover and cook off any remaining water for maximum crispiness."
  },
  "proj_rec_105": {
    "title": "Greek Eggplant Moussaka",
    "teaser": "Rich layered bake with roasted eggplant, meat sauce, and béchamel.",
    "tags": [
      "🇬🇷 Greece",
      "🔥 Hearty"
    ],
    "ingredients": [
      {
        "name": "Eggplants",
        "amount": "2 pcs"
      },
      {
        "name": "Ground beef + tomatoes",
        "amount": "500 g"
      },
      {
        "name": "Béchamel sauce + cheese",
        "amount": "400 ml"
      }
    ],
    "instructions": "1. Roast eggplant slices for 15 min.\n2. Layer eggplant, meat sauce, and béchamel in a baking dish.\n3. Bake for 30 min at 190°C until bubbling and golden."
  },
  "proj_rec_106": {
    "title": "Korean Bibimbap Bowl",
    "teaser": "Vibrant rice bowl with sautéed veggies, marinated beef, and gochujang.",
    "tags": [
      "🇰🇷 Asia",
      "🔥 Hit"
    ],
    "ingredients": [
      {
        "name": "Cooked rice",
        "amount": "2 servings"
      },
      {
        "name": "Beef in soy sauce",
        "amount": "200 g"
      },
      {
        "name": "Carrots + spinach + mushrooms + cucumber",
        "amount": "250 g"
      },
      {
        "name": "Eggs + gochujang paste",
        "amount": "2 pcs"
      }
    ],
    "instructions": "1. Quickly stir-fry the vegetables and beef separately.\n2. Arrange in neat sections over hot rice, placing a fried egg and a spoonful of gochujang in the center."
  },
  "proj_rec_107": {
    "title": "Beef & Bean Chili Con Carne",
    "teaser": "Warming Tex-Mex stew packed with bold spices.",
    "tags": [
      "🇲🇽 Mexico",
      "🌶️ Spicy"
    ],
    "ingredients": [
      {
        "name": "Ground beef",
        "amount": "450 g"
      },
      {
        "name": "Red kidney beans + corn",
        "amount": "400 g"
      },
      {
        "name": "Peeled plum tomatoes",
        "amount": "400 g"
      },
      {
        "name": "Cumin + chili + square of dark chocolate",
        "amount": "to taste"
      }
    ],
    "instructions": "1. Brown the ground beef with onion and spices.\n2. Add tomatoes, beans, and corn, and simmer for 25 min.\n3. Stir in a square of dark chocolate for rich depth of flavor."
  },
  "proj_rec_108": {
    "title": "Kung Pao Chicken with Peanuts",
    "teaser": "Classic Sichuan stir-fry ready in 15 minutes.",
    "tags": [
      "🇨🇳 Asia",
      "🌶️ Spicy"
    ],
    "ingredients": [
      {
        "name": "Chicken breast",
        "amount": "350 g"
      },
      {
        "name": "Roasted peanuts",
        "amount": "50 g"
      },
      {
        "name": "Bell pepper + green onion + chili",
        "amount": "150 g"
      },
      {
        "name": "Soy sauce + vinegar + honey",
        "amount": "4 tbsp"
      }
    ],
    "instructions": "1. Stir-fry the chicken quickly over high heat.\n2. Toss in bell pepper, chili, sauce, and peanuts, cooking for 2 min until glossy."
  },
  "proj_rec_109": {
    "title": "Cheesy Herb Omelet Lavash Wrap",
    "teaser": "Hot, satisfying crispy wrap in 7 minutes.",
    "tags": [
      "⚡ 7 min",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Eggs",
        "amount": "2 pcs"
      },
      {
        "name": "Lavash flatbread",
        "amount": "1 sheet"
      },
      {
        "name": "Hard cheese + tomato + fresh herbs",
        "amount": "80 g"
      }
    ],
    "instructions": "1. Pour beaten eggs into a skillet and press a sheet of lavash on top.\n2. Once the egg sets, flip it over, add cheese, tomato, and herbs, and roll up tightly."
  },
  "proj_rec_110": {
    "title": "Pan-Seared Crispy Chicken Tenders",
    "teaser": "Juicy, golden strips with no deep-frying in 12 min.",
    "tags": [
      "⚡ 12 min",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Chicken breast",
        "amount": "350 g"
      },
      {
        "name": "Paprika + garlic powder + breadcrumbs",
        "amount": "3 tbsp"
      },
      {
        "name": "Egg",
        "amount": "1 pc"
      }
    ],
    "instructions": "1. Slice chicken breast into strips, dip in beaten egg, then coat in spiced breadcrumbs.\n2. Pan-fry for 3 min per side until crisp and golden."
  },
  "proj_rec_111": {
    "title": "Buckwheat with Mushrooms & Caramelized Onions",
    "teaser": "Simple, wholesome, and irresistibly aromatic dinner.",
    "tags": [
      "💰 Budget",
      "🌱 Vegan"
    ],
    "ingredients": [
      {
        "name": "Buckwheat groats",
        "amount": "150 g"
      },
      {
        "name": "Button mushrooms",
        "amount": "250 g"
      },
      {
        "name": "Onion + butter or oil",
        "amount": "1 pc"
      }
    ],
    "instructions": "1. Cook the buckwheat until tender.\n2. Sauté mushrooms and onions until deeply browned and sweet.\n3. Toss together and finish with fresh dill."
  },
  "proj_rec_112": {
    "title": "Melted Cheddar Tuna Melt Toast",
    "teaser": "Crispy, gooey hot sandwich ready in 8 minutes.",
    "tags": [
      "⚡ 8 min",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Bread",
        "amount": "4 slices"
      },
      {
        "name": "Canned tuna",
        "amount": "160 g"
      },
      {
        "name": "Yogurt + cucumber + onion",
        "amount": "2 tbsp"
      },
      {
        "name": "Cheddar cheese",
        "amount": "2 slices"
      }
    ],
    "instructions": "1. Mix tuna with yogurt and finely diced cucumber and onion.\n2. Spread onto bread, top with cheddar, and toast in a covered skillet for 3 min until melted."
  },
  "proj_rec_113": {
    "title": "One-Pan Chickpeas, Spinach & Cherry Tomatoes",
    "teaser": "Plant-based protein dinner ready in 10 minutes.",
    "tags": [
      "⚡ 10 min",
      "🌱 Vegan"
    ],
    "ingredients": [
      {
        "name": "Canned chickpeas",
        "amount": "300 g"
      },
      {
        "name": "Cherry tomatoes + spinach",
        "amount": "200 g"
      },
      {
        "name": "Garlic + smoked paprika",
        "amount": "2 cloves"
      }
    ],
    "instructions": "1. Sauté garlic, smoked paprika, and chickpeas for 4 min.\n2. Add cherry tomatoes and spinach and cook for 3 min until wilted and tender."
  },
  "proj_rec_114": {
    "title": "Quick Egg Drop Corn Noodle Soup",
    "teaser": "Cozy, steaming bowl of soup in 10 minutes.",
    "tags": [
      "⚡ 10 min",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Broth or water",
        "amount": "700 ml"
      },
      {
        "name": "Egg noodles",
        "amount": "120 g"
      },
      {
        "name": "Sweet corn + egg",
        "amount": "100 g + 1 pc"
      },
      {
        "name": "Soy sauce",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Bring broth to a boil with sweet corn and noodles [4 min].\n2. Drizzle in the beaten egg in a thin stream while stirring, then season with soy sauce."
  },
  "proj_rec_115": {
    "title": "Garlic Parmesan Roasted Zucchini",
    "teaser": "Light, crispy side dish ready in 15 minutes.",
    "tags": [
      "⚡ 15 min",
      "🌱 Vegetarian"
    ],
    "ingredients": [
      {
        "name": "Young zucchini",
        "amount": "2 pcs"
      },
      {
        "name": "Grated Parmesan",
        "amount": "50 g"
      },
      {
        "name": "Garlic + olive oil",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Cut zucchini into spears and toss with olive oil, minced garlic, and Parmesan.\n2. Roast for 12–15 min at 210°C until golden."
  },
  "proj_rec_116": {
    "title": "Cheesy Tomato Pizza Omelet",
    "teaser": "Flourless low-carb keto dinner in just 10 min.",
    "tags": [
      "⚡ 10 min",
      "💪 Protein"
    ],
    "ingredients": [
      {
        "name": "Eggs",
        "amount": "3 pcs"
      },
      {
        "name": "Mozzarella",
        "amount": "60 g"
      },
      {
        "name": "Cherry tomatoes + olives + oregano",
        "amount": "80 g"
      }
    ],
    "instructions": "1. Pour beaten eggs into a hot skillet.\n2. Scatter cherry tomatoes, olives, and mozzarella over the top, cover, and cook for 4 min."
  },
  "proj_rec_117": {
    "title": "Couscous with Fresh Veggies & Feta",
    "teaser": "Steams to perfection in just 5 minutes.",
    "tags": [
      "⚡ 10 min",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Couscous",
        "amount": "150 g"
      },
      {
        "name": "Boiling water",
        "amount": "200 ml"
      },
      {
        "name": "Tomatoes + cucumber + feta",
        "amount": "200 g"
      },
      {
        "name": "Olive oil + lemon",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Pour boiling water and a drizzle of olive oil over couscous, cover, and let stand for 5 min.\n2. Fluff with a fork and fold in diced veggies and crumbled feta."
  },
  "proj_rec_118": {
    "title": "Pan-Seared Halloumi with Honey & Thyme",
    "teaser": "Cypriot appetizer that sears up in 4 minutes.",
    "tags": [
      "⚡ 8 min",
      "🧀 Cheesy"
    ],
    "ingredients": [
      {
        "name": "Halloumi cheese",
        "amount": "200 g"
      },
      {
        "name": "Honey + thyme",
        "amount": "1 tbsp"
      },
      {
        "name": "Lemon",
        "amount": "0.5 pc"
      }
    ],
    "instructions": "1. Slice halloumi and sear in a dry skillet for 2 min per side until golden.\n2. Drizzle with honey, scatter fresh thyme, and finish with a squeeze of lemon."
  },
  "proj_rec_119": {
    "title": "Creamy Baked Dumplings with Cheese",
    "teaser": "A cozy 15-minute upgrade for classic dumplings.",
    "tags": [
      "⚡ 15 min",
      "🔥 Hearty"
    ],
    "ingredients": [
      {
        "name": "Pelmeni dumplings",
        "amount": "350 g"
      },
      {
        "name": "20% cream",
        "amount": "150 ml"
      },
      {
        "name": "Hard cheese + dill",
        "amount": "80 g"
      }
    ],
    "instructions": "1. Boil dumplings until half-cooked.\n2. Transfer to a baking dish, pour in cream, top with grated cheese, and bake for 10 min at 200°C."
  },
  "proj_rec_120": {
    "title": "Tofu & Veggie Soy Stir-Fry",
    "teaser": "Crisp-tender veggies in 10 minutes flat.",
    "tags": [
      "⚡ 10 min",
      "🌱 Vegan"
    ],
    "ingredients": [
      {
        "name": "Broccoli + bell pepper + carrot",
        "amount": "350 g"
      },
      {
        "name": "Diced tofu",
        "amount": "180 g"
      },
      {
        "name": "Soy sauce + garlic + ginger",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Pan-fry tofu cubes for 3 min until golden.\n2. Add vegetables and sauce, stir-frying over high heat for 5 min."
  },
  "proj_rec_121": {
    "title": "No-Knead Dutch Oven Homemade Bread",
    "teaser": "Crackling bakery crust and airy crumb from just 4 ingredients.",
    "tags": [
      "🍞 Bread",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Wheat flour",
        "amount": "450 g"
      },
      {
        "name": "Warm water",
        "amount": "350 ml"
      },
      {
        "name": "Instant dry yeast",
        "amount": "3 g"
      },
      {
        "name": "Salt",
        "amount": "1.5 tsp"
      }
    ],
    "instructions": "1. Stir flour, water, yeast, and salt together with a spoon, cover, and let ferment for 8–12 h.\n2. Shape into a round loaf on parchment paper.\n3. Bake in a preheated covered Dutch oven for 30 min at 230°C, then 15 min uncovered."
  },
  "proj_rec_122": {
    "title": "Artisan Sourdough Bread",
    "teaser": "True craft sourdough with deep, tangy bakery aroma.",
    "tags": [
      "🍞 Bread",
      "👑 Craft"
    ],
    "ingredients": [
      {
        "name": "Bread flour + whole wheat flour",
        "amount": "500 g"
      },
      {
        "name": "Active sourdough starter",
        "amount": "100 g"
      },
      {
        "name": "Water",
        "amount": "340 ml"
      },
      {
        "name": "Salt",
        "amount": "10 g"
      }
    ],
    "instructions": "1. Mix flour, water, and starter, performing 4 stretch-and-folds every 30 min.\n2. Shape into a loaf and cold-proof in the fridge overnight.\n3. Bake with steam for 20 min at 240°C, then 20 min at 210°C."
  },
  "proj_rec_123": {
    "title": "Homemade Dry-Cured Pork Loin [Balyk]",
    "teaser": "Tender spiced cured pork tenderloin with zero nitrites.",
    "tags": [
      "🥩 Craft",
      "👑 Premium"
    ],
    "ingredients": [
      {
        "name": "Pork tenderloin or loin",
        "amount": "800 g"
      },
      {
        "name": "Coarse salt + sugar",
        "amount": "4 tbsp + 1 tbsp"
      },
      {
        "name": "Paprika, coriander, black pepper, garlic",
        "amount": "3 tbsp"
      }
    ],
    "instructions": "1. Coat the meat in salt and sugar and refrigerate under a weight for 48 h.\n2. Rinse, pat dry, and coat generously in spices.\n3. Wrap in cheesecloth and air-cure in a cool, ventilated spot for 7–10 days."
  },
  "proj_rec_124": {
    "title": "Homemade Beef Basturma in Chaman Crust",
    "teaser": "Authentic Caucasian air-cured beef wrapped in fragrant fenugreek paste.",
    "tags": [
      "🥩 Craft",
      "👑 Chef"
    ],
    "ingredients": [
      {
        "name": "Beef tenderloin",
        "amount": "1 kg"
      },
      {
        "name": "Coarse salt",
        "amount": "100 g"
      },
      {
        "name": "Fenugreek (chaman) + paprika + garlic + chili",
        "amount": "120 g"
      }
    ],
    "instructions": "1. Salt-cure the beef for 3 days, draining liquid daily, then rinse and press under weight for 2 days.\n2. Mix fenugreek and spices with warm water into a thick paste.\n3. Coat the meat evenly and dry-cure for 10–14 days."
  },
  "proj_rec_125": {
    "title": "Uzbek Flaky Puff Pastry Beef Samsa",
    "teaser": "Golden flaky triangles filled with hand-chopped beef and cumin.",
    "tags": [
      "🥟 Baking",
      "🇺🇿 Eastern"
    ],
    "ingredients": [
      {
        "name": "Unleavened puff pastry",
        "amount": "500 g"
      },
      {
        "name": "Finely chopped beef",
        "amount": "400 g"
      },
      {
        "name": "Yellow onions",
        "amount": "300 g"
      },
      {
        "name": "Cumin + black pepper + egg yolk + sesame seeds",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Finely chop the beef and onions, mixing with cumin, salt, and pepper.\n2. Roll out pastry, add filling, and pinch shut into triangles.\n3. Brush with egg yolk, sprinkle sesame seeds, and bake for 30 min at 195°C."
  },
  "proj_rec_126": {
    "title": "Georgian Sulguni Cheese & Herb Khinkali",
    "teaser": "Delicate Georgian cheese-filled dumplings—a vegetarian twist on the classic.",
    "tags": [
      "🇬🇪 Georgia",
      "🧀 Cheesy"
    ],
    "ingredients": [
      {
        "name": "Flour + water + salt",
        "amount": "400 g"
      },
      {
        "name": "Sulguni + Imeretian cheese",
        "amount": "350 g"
      },
      {
        "name": "Cilantro + mint + butter",
        "amount": "50 g"
      }
    ],
    "instructions": "1. Knead a firm dough and roll into rounds.\n2. Mix grated cheese with chopped herbs and small knobs of butter.\n3. Pleat into khinkali pouches and boil for 6–7 min."
  },
  "proj_rec_127": {
    "title": "Oven-Roasted Garlic Pork [Buzhenina]",
    "teaser": "Juicy spiced roast pork for sandwiches instead of store-bought cold cuts.",
    "tags": [
      "🥩 Craft",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Pork shoulder or ham",
        "amount": "1 kg"
      },
      {
        "name": "Garlic + mustard + paprika + coriander",
        "amount": "4 tbsp"
      },
      {
        "name": "Salt + oil",
        "amount": "1.5 tbsp"
      }
    ],
    "instructions": "1. Stud the pork with garlic cloves, rub with salt, mustard, and spices, and marinate overnight.\n2. Roast in an oven bag for 90 min at 175°C.\n3. Let cool right inside the bag for maximum juiciness."
  },
  "proj_rec_128": {
    "title": "Dry-Cured Ukrainian Salo with Garlic & Pepper",
    "teaser": "Tender, melt-in-your-mouth cured pork belly.",
    "tags": [
      "🇺🇦 Classic",
      "🥩 Craft"
    ],
    "ingredients": [
      {
        "name": "Pork belly with meat streak",
        "amount": "700 g"
      },
      {
        "name": "Coarse salt",
        "amount": "4 tbsp"
      },
      {
        "name": "Garlic + black pepper + bay leaf",
        "amount": "1 head"
      }
    ],
    "instructions": "1. Rub the salo generously with salt on all sides.\n2. Coat with crushed garlic, black pepper, and crumbled bay leaf.\n3. Cure in the fridge for 3 days, then transfer to the freezer."
  },
  "proj_rec_129": {
    "title": "Homemade Chicken Sausage [Additive-Free]",
    "teaser": "100% natural, juicy chicken cold cuts for breakfast.",
    "tags": [
      "💪 Protein",
      "🥩 Craft"
    ],
    "ingredients": [
      {
        "name": "Chicken breast + thigh",
        "amount": "800 g"
      },
      {
        "name": "20% cream",
        "amount": "150 ml"
      },
      {
        "name": "Garlic + nutmeg + paprika",
        "amount": "2 tsp"
      }
    ],
    "instructions": "1. Blend half the meat with cream until smooth; finely dice the other half.\n2. Mix with spices and wrap tightly in plastic wrap and foil like a log.\n3. Poach gently at 85°C for 50 min, then chill completely."
  },
  "proj_rec_130": {
    "title": "Homemade Cream Cheese from Sour Cream & Yogurt",
    "teaser": "Silky Philadelphia-style spread for a fraction of the store price.",
    "tags": [
      "🧀 Cheesy",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "20% sour cream",
        "amount": "400 g"
      },
      {
        "name": "Greek yogurt or kefir",
        "amount": "300 g"
      },
      {
        "name": "Salt + lemon juice",
        "amount": "0.5 tsp"
      }
    ],
    "instructions": "1. Stir sour cream, yogurt, and salt together.\n2. Pour into 4 layers of cheesecloth set in a strainer with a light weight on top and refrigerate for 12 h.\n3. Whip with a fork until smooth and creamy."
  },
  "proj_rec_131": {
    "title": "20-Minute Homemade Adyghe Cheese",
    "teaser": "Fresh, delicate farm-style cheese from just 2 ingredients.",
    "tags": [
      "🧀 Cheesy",
      "🥩 Craft"
    ],
    "ingredients": [
      {
        "name": "Whole milk (3.2%+)",
        "amount": "2 L"
      },
      {
        "name": "Kefir or apple cider vinegar",
        "amount": "400 ml"
      },
      {
        "name": "Salt",
        "amount": "1 tsp"
      }
    ],
    "instructions": "1. Heat milk to 90°C and slowly pour in kefir or vinegar.\n2. Once the whey separates, transfer the curds to cheesecloth.\n3. Season with salt and press under a light weight for 2 h."
  },
  "proj_rec_132": {
    "title": "Herb-Infused Oven-Dried Tomatoes in Olive Oil",
    "teaser": "Italian pantry delicacy to enjoy all winter long.",
    "tags": [
      "🇮🇹 Italy",
      "🥩 Craft"
    ],
    "ingredients": [
      {
        "name": "Plum tomatoes",
        "amount": "1 kg"
      },
      {
        "name": "Olive oil",
        "amount": "200 ml"
      },
      {
        "name": "Garlic + oregano + rosemary + salt",
        "amount": "2 tbsp"
      }
    ],
    "instructions": "1. Halve the tomatoes, scoop out the seeds, and season with salt and herbs.\n2. Slow-dry in the oven for 3 h at 95°C with the door slightly ajar.\n3. Pack into a jar with sliced garlic and submerge in warm olive oil."
  },
  "proj_rec_133": {
    "title": "1-Minute Homemade Classic Mayonnaise",
    "teaser": "Thick, rich all-natural mayo with no preservatives.",
    "tags": [
      "⚡ 5 min",
      "💰 Budget"
    ],
    "ingredients": [
      {
        "name": "Room-temperature egg",
        "amount": "1 pc"
      },
      {
        "name": "Neutral refined oil",
        "amount": "180 ml"
      },
      {
        "name": "Mustard + lemon juice + salt",
        "amount": "1 tsp + 1 tbsp"
      }
    ],
    "instructions": "1. Place all ingredients in a tall immersion-blender jar.\n2. Rest the blender at the bottom, turn on without lifting for 15 sec until emulsified, then slowly draw upward."
  },
  "proj_rec_134": {
    "title": "Homemade Rye Bread Kvass",
    "teaser": "Refreshing traditional fermented drink made with toasted rye bread.",
    "tags": [
      "🇺🇦 Classic",
      "🍵 Drink"
    ],
    "ingredients": [
      {
        "name": "Toasted rye bread",
        "amount": "300 g"
      },
      {
        "name": "Boiled water",
        "amount": "3 L"
      },
      {
        "name": "Sugar + raisins + yeast",
        "amount": "150 g + 20 g + 3 g"
      }
    ],
    "instructions": "1. Pour boiling water over toasted rye bread crusts and steep for 4 h.\n2. Strain, stir in sugar, yeast, and raisins, and ferment in a warm spot for 24 h.\n3. Bottle and chill thoroughly."
  },
  "proj_rec_135": {
    "title": "Crispy Homemade French Baguette",
    "teaser": "Blistered golden crust and an open, airy crumb.",
    "tags": [
      "🍞 Bread",
      "🇫🇷 France"
    ],
    "ingredients": [
      {
        "name": "Bread flour",
        "amount": "350 g"
      },
      {
        "name": "Water",
        "amount": "240 ml"
      },
      {
        "name": "Dry yeast + salt",
        "amount": "4 g + 7 g"
      }
    ],
    "instructions": "1. Knead a hydrated dough and let rise for 1.5 h.\n2. Shape into 2 baguettes and score diagonally.\n3. Bake with a pan of water on the oven floor for 22 min at 230°C."
  }
};

export function localizeRecipe(recipe: VaultRecipe, lang: SupportedLangCode): VaultRecipe {
  if (lang === 'uk' || recipe.source !== 'official') return recipe;
  const tr = lang === 'ja' ? (OFFICIAL_RECIPES_JA[recipe.id] ?? OFFICIAL_RECIPES_EN[recipe.id]) : OFFICIAL_RECIPES_EN[recipe.id];
  if (!tr) return recipe;
  return { ...recipe, ...tr };
}
