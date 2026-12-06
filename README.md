# Hygge & Mums

A personal, online cookbook of the recipes worth making again. It does four jobs:

1. **Inspire**: tell it what you have and what you feel like, and it suggests what to make.
2. **Recipes**: every recipe in depth, with scalable ingredients, the method, why it works, and its own timeline. Menus are listed there too; the **Full menu** filter shows only them.
3. **Plan dinner**: pick one or more dishes (or a whole menu) and get a *kitchen score*, one timeline across your
   board, oven, pans and resting spots where everything lands on the table at the same time.
4. **Shopping list**: tick what you already have and copy the rest as a plain `- item` list, straight into your notes.

The main path: search **"pita"**, open **Pita night**, press **Plan this dinner**. Tick what you have, copy the
shopping list, then cook from the score and the step-by-step list.

## Running it

It is a static site with no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

It also works as-is on GitHub Pages. Your selections are kept in your own browser (localStorage).

## Adding a recipe

All recipes live in [`js/data.js`](js/data.js). Copy an existing recipe and edit it. Each step names
the piece of kitchen kit it uses, how long it takes, whether it needs your hands, which steps must come first, and
how long its result can wait. The scheduler in [`js/schedule.js`](js/schedule.js) uses that to build the score:
everything is aimed at serving time, work that keeps is pulled to the front, and you never get two hands-on jobs
at once.

Menus (like Pita night) are just lists of recipes with servings, also in `js/data.js`.

When a recipe comes from somewhere else, give it a `source` with the author's name and link; it appears at the
bottom of the recipe page. Write the method in your own words and record anything you changed in a note titled
"Your changes".

## Files

```
index.html        page shell
css/style.css     all styling
js/data.js        recipes, menus, pantry/aisles
js/schedule.js    kitchen-score scheduler
js/app.js         pages, routing, shopping list, score rendering
```
