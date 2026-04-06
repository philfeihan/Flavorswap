import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'flavorswap.db')

recipes = [
    {
        "name": "Egusi Soup",
        "image_url": "http://localhost:5051/static/egusi.jpg",
	"main_ingredient_url": "http://localhost:5051/static/egusi_ingredient.jpg",
        "carbs": 15.31, "proteins": 28.33, "fats": 47.37, "kcal": 557,
        "cooking_time": "40 minutes", "category": "african",
        "origin": "Nigerian · Soup",
        "description": "Rich and hearty Nigerian egusi soup made with ground melon seeds.",
        "instructions": "Servings: 4\nCooking time: ~40 minutes\n\nIngredients\n1 cup ground egusi (melon seeds)\n3 tbsp palm oil\n1 small onion, chopped\n2 cups spinach, kale, or ugu (pumpkin leaves), chopped\n2 tbsp ground crayfish\n1/2 cup stockfish or dried fish, soaked and cleaned\n1/2 cup shrimp or ground shrimp powder (optional)\n1-2 bouillon cubes\n1 cup meat or fish stock\n1 scotch bonnet pepper, blended (optional)\nSalt to taste\n\nInstructions\n1. Heat palm oil in a pot over medium heat. Add chopped onions and saute for 2-3 minutes.\n2. Stir in the ground egusi and cook gently for 3-4 minutes until it thickens slightly.\n3. Add stock, blended pepper, crayfish powder, bouillon, and soaked stockfish. Stir and simmer for 10-15 minutes.\n4. Stir in shrimp or dried fish if using. Allow the soup to cook and thicken.\n5. Add chopped ugu leaves, kale, or spinach. Cook for 3-5 minutes until wilted.\n6. Taste and add salt if needed.",
        "original": [("Ground Egusi","1 cup"),("Palm Oil","3 tbsp"),("Onion","1 small"),("Ugu Leaves","2 cups"),("Crayfish","2 tbsp"),("Stockfish","1/2 cup"),("Bouillon Cube","1-2 pcs"),("Stock","1 cup")],
        "na": [("Pumpkin Seeds","1 cup"),("Vegetable Oil","3 tbsp"),("Onion","1 small"),("Spinach","2 cups"),("Shrimp Powder","2 tbsp"),("Dried Cod","1/2 cup"),("Chicken Stock Cube","1-2 pcs"),("Chicken Broth","1 cup")]
    },
    {
        "name": "Moi Moi",
        "image_url": "http://localhost:5051/static/moimoi.jpg",
	"main_ingredient_url": "http://localhost:5051/static/moimoi_ingredient.jpg",
	"carbs": None, "proteins": None, "fats": None, "kcal": 559,
        "cooking_time": "50 minutes", "category": "african",
        "origin": "Nigerian · Steamed",
        "description": "Steamed bean pudding made from blended black-eyed peas.",
        "instructions": "Servings: 4-6\n\nIngredients\n2 cups peeled black-eyed peas (beans)\n1 red big bell pepper\n1 small onion\n1 scotch bonnet pepper (optional)\n1/2 cup palm oil (or vegetable oil)\n2 tbsp ground crayfish\n1 bouillon cube\nSalt to taste\n1 cup water or stock\n\nOptional fillings: Cooked shrimp, boiled egg slices, cooked fish\n\nInstructions\n1. Soak beans for 10-15 minutes. Remove the skins and rinse until clean.\n2. Blend the peeled beans with red bell pepper, onion, and scotch bonnet pepper until smooth.\n3. Pour the blended mixture into a bowl. Add palm oil, ground crayfish, bouillon cube, salt, and water/stock. Mix until smooth.\n4. Pour the batter into greased ramekins, foil containers, or banana leaves. Add shrimp, egg slices, or fish if desired.\n5. Place containers in a pot with some water at the bottom. Cover and steam for 35-45 minutes until firm.\n6. Insert a toothpick or knife; it should come out clean.",
        "original": [("Black-eyed Peas","2 cups"),("Palm Oil","1/2 cup"),("Red Bell Pepper","1 whole"),("Onion","1 small"),("Crayfish","2 tbsp"),("Bouillon Cube","1 pc")],
        "na": [("Canned Black-eyed Peas","2 cups"),("Vegetable Oil","1/2 cup"),("Red Bell Pepper","1 whole"),("Onion","1 small"),("Shrimp Powder","2 tbsp"),("Chicken Stock Cube","1 pc")]
    },
    {
        "name": "Ugu Yam Dish",
        "image_url": "http://localhost:5051/static/ugu.jpg",
	"main_ingredient_url": "http://localhost:5051/static/ugu_ingredient.jpg",
	"carbs": 2.33, "proteins": 3.15, "fats": 1.2, "kcal": None,
        "cooking_time": "30-35 minutes", "category": "african",
        "origin": "Nigerian · Side Dish",
        "description": "Traditional Nigerian yam dish with ugu leaves.",
        "instructions": "See recipe for full instructions.",
        "original": [("Yam","500g"),("Ugu Leaves","2 cups"),("Palm Oil","2 tbsp"),("Onion","1 small")],
        "na": [("Sweet Potato","500g"),("Spinach","2 cups"),("Vegetable Oil","2 tbsp"),("Onion","1 small")]
    },
    {
        "name": "Amala + Ewedu",
        "image_url": "http://localhost:5051/static/amala.jpg",
	"main_ingredient_url": "http://localhost:5051/static/amala_ingredient.jpg",
	"carbs": 5.0, "proteins": 4.65, "fats": 0.25, "kcal": 35,
        "cooking_time": "45 minutes", "category": "african",
        "origin": "Nigerian · Swallow",
        "description": "Amala served with smooth and slimy ewedu soup.",
        "instructions": "Servings: 4\nCooking Time: ~45 minutes\n\nIngredients\n2 cups fresh Ewedu leaves\n1 tsp locust beans (iru)\n1/2 tsp ground crayfish\nSalt to taste\n\nInstructions\n1. Boil Ewedu leaves in a small amount of water for 5 minutes.\n2. Blend or whisk until smooth and slightly slimy.\n3. Add locust beans, crayfish, and salt.\n4. Simmer briefly and set aside.",
        "original": [("Yam Flour","2 cups"),("Ewedu Leaves","2 cups"),("Locust Beans","1 tsp"),("Crayfish","1/2 tsp")],
        "na": [("Plantain Flour","2 cups"),("Spinach","2 cups"),("Fermented Soybeans","1 tsp"),("Shrimp Powder","1/2 tsp")]
    },
    {
        "name": "Jollof Rice",
        "image_url": "http://localhost:5051/static/jollof.jpg",
	"main_ingredient_url": "http://localhost:5051/static/jollof_ingredient.jpg",
	"carbs": 28.0, "proteins": 2.7, "fats": 0.3, "kcal": 130,
        "cooking_time": "45 minutes", "category": "african",
        "origin": "West African · Rice",
        "description": "Classic West African jollof rice cooked in a rich tomato sauce.",
        "instructions": "Servings: 4\nCooking Time: ~45 minutes\n\nIngredients\n2 cups long-grain parboiled rice\n4 large tomatoes\n1 red bell pepper\n1 onion\n2 tbsp tomato paste\n3 cups chicken or vegetable stock\n3 tbsp vegetable oil\n1 tsp thyme\n1 tsp curry powder\n1 tbsp butter\n1 bouillon cube\nSalt to taste\n1 cup mixed vegetables (optional)\n1 cup cooked chicken or shrimp (optional)\n\nInstructions\n1. Blend tomatoes, bell pepper, and half of the onion until smooth.\n2. Heat vegetable oil in a pot. Add the remaining chopped onion and saute for 2-3 minutes.\n3. Add tomato paste and fry for about 3 minutes.\n4. Pour in the blended pepper mixture. Cook for 10-15 minutes until the sauce thickens.\n5. Add thyme, curry powder, bouillon cube, and salt. Pour in stock and stir.\n6. Add the washed rice into the sauce. Stir well.\n7. Cover the pot and cook on low heat for about 20 minutes.\n8. Stir in mixed vegetables and cooked chicken or shrimp if desired.\n9. Allow the rice to steam for another 5 minutes until tender.\n10. Add one tbsp of butter for a more flavorful taste.",
        "original": [("Parboiled Rice","2 cups"),("Fresh Tomatoes","4 whole"),("Red Bell Pepper","1 whole"),("Tomato Paste","2 tbsp"),("Vegetable Oil","3 tbsp"),("Bouillon Cube","1 pc"),("Thyme","1 tsp"),("Curry Powder","1 tsp")],
        "na": [("Long Grain Rice","2 cups"),("Canned Tomatoes","400ml"),("Red Bell Pepper","1 whole"),("Tomato Paste","2 tbsp"),("Vegetable Oil","3 tbsp"),("Chicken Stock Cube","1 pc"),("Dried Thyme","1 tsp"),("Curry Powder","1 tsp")]
    },
]

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

cursor.execute("DELETE FROM ingredients")
cursor.execute("DELETE FROM recipes")

for r in recipes:
    cursor.execute(
        '''INSERT INTO recipes (name, origin, description, image_url, main_ingredient_url, kcal, carbs, proteins, fats, cooking_time, instructions, category, user_id)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)''',
        (r['name'], r['origin'], r['description'], r['image_url'], r['main_ingredient_url'],
         r['kcal'], r['carbs'], r['proteins'], r['fats'], r['cooking_time'], r['instructions'], r['category'])
    )
    recipe_id = cursor.lastrowid
    for name, amount in r['original']:
        cursor.execute('INSERT INTO ingredients (recipe_id, name, amount, type) VALUES (?,?,?,?)', (recipe_id, name, amount, 'original'))
    for name, amount in r['na']:
        cursor.execute('INSERT INTO ingredients (recipe_id, name, amount, type) VALUES (?,?,?,?)', (recipe_id, name, amount, 'na'))

conn.commit()
conn.close()
print(f"Done! Added {len(recipes)} recipes.")
