/*
  Cookbook data.

  Adding a recipe: copy one of the objects in `recipes` and edit it.

  Recipe fields worth knowing
    cuisine indian | thai | italian | jamaican | mexican (the Recipes page filters by these)
    tags    moods and categories; snack, salad, dessert, breakfast, pasta and bread are Recipes page filters
    source  { name, url } of the original author; shown as a link at the bottom of the recipe
    draft   true for recipes written for the cookbook that have not been cooked yet
    batch   true for bakes made in a fixed batch; a dinner keeps their size instead of scaling to the number of people
    notes   "How it works" cards; a note titled "Your changes" records how you adapted the original

  Ingredient fields
    id      unique within the recipe, used as {id} inside step text (defaults to key)
    key     what you buy; links pantry, shopping list and inspiration (see `pantry` below)
    qty     number, [min, max] range, or null ("salt")
    unit    'g', 'dl', 'tbsp', 'tsp', 'clove', 'can', '' (pieces) ...
    name    how it reads in the recipe (defaults to key); `plural` when qty > 1
    note    trailing note, e.g. 'finely chopped'

  Step fields
    equipment  board | counter | microwave | oven | pan | saucepan | pot   (the lanes)
    vessel     optional: steps sharing a vessel stay in the same pan
    duration   minutes
    hands      'full' (needs you), 'light' (check every few minutes), 'none' (runs on its own)
    after      ids of steps that must finish first; 'recipe-id:step-id' for a step in another dish
               (only applies when both are in the same dinner)
    holds      minutes the result can wait before the next step / serving
*/
window.COOKBOOK = {
  equipment: {
    board:     { label: 'Board',     count: 2, order: 0 },
    counter:   { label: 'Resting',   count: 6, order: 1 },
    microwave: { label: 'Microwave', count: 1, order: 2 },
    oven:      { label: 'Oven',      count: 1, order: 3 },
    pan:       { label: 'Pan',       count: 3, order: 4 },
    saucepan:  { label: 'Saucepan',  count: 2, order: 5 },
    pot:       { label: 'Pot',       count: 2, order: 6 }
  },

  aisles: ['Produce', 'Meat & fish', 'Dairy & chilled', 'Frozen', 'Pantry', 'Spices', 'Other'],

  // key -> aisle, whether it is a staple most kitchens already have,
  // and the plural used on the shopping list
  pantry: {
    'carrots': { aisle: 'Produce' },
    'beetroot': { aisle: 'Produce' },
    'shallot': { aisle: 'Produce', plural: 'shallots' },
    'garlic': { aisle: 'Produce' },
    'lemon': { aisle: 'Produce', plural: 'lemons' },
    'eggplant': { aisle: 'Produce', plural: 'eggplants' },
    'cucumber': { aisle: 'Produce', plural: 'cucumbers' },
    'fresh dill': { aisle: 'Produce' },
    'flat-leaf parsley': { aisle: 'Produce' },
    'chicken thighs': { aisle: 'Meat & fish' },
    'feta': { aisle: 'Dairy & chilled' },
    'butter': { aisle: 'Dairy & chilled' },
    'cream': { aisle: 'Dairy & chilled' },
    'parmesan': { aisle: 'Dairy & chilled' },
    'greek yogurt': { aisle: 'Dairy & chilled' },
    'gnocchi': { aisle: 'Dairy & chilled' },
    'mayonnaise': { aisle: 'Dairy & chilled' },
    'spinach': { aisle: 'Produce' },
    'edamame beans': { aisle: 'Frozen' },
    'peas': { aisle: 'Frozen' },
    'broad beans': { aisle: 'Pantry' },
    'chickpeas': { aisle: 'Pantry' },
    'walnuts': { aisle: 'Pantry' },
    'tahini': { aisle: 'Pantry' },
    'honey': { aisle: 'Pantry' },
    'dijon mustard': { aisle: 'Pantry' },
    'cider vinegar': { aisle: 'Pantry' },
    'sriracha': { aisle: 'Pantry' },
    'white wine': { aisle: 'Other' },
    "za'atar": { aisle: 'Spices' },
    'chili flakes': { aisle: 'Spices' },
    'smoked paprika': { aisle: 'Spices' },
    'ground cumin': { aisle: 'Spices' },
    'ground coriander': { aisle: 'Spices' },
    'garlic powder': { aisle: 'Spices' },
    'onion': { aisle: 'Produce', plural: 'onions' },
    'red onion': { aisle: 'Produce', plural: 'red onions' },
    'tomatoes': { aisle: 'Produce' },
    'green chillies': { aisle: 'Produce' },
    'fresh coriander': { aisle: 'Produce' },
    'curry leaves': { aisle: 'Produce' },
    'ginger': { aisle: 'Produce' },
    'lemongrass': { aisle: 'Produce' },
    'galangal': { aisle: 'Produce' },
    'kaffir lime leaves': { aisle: 'Produce' },
    'birds eye chillies': { aisle: 'Produce' },
    'limes': { aisle: 'Produce', plural: 'limes' },
    'bean sprouts': { aisle: 'Produce' },
    'potatoes': { aisle: 'Produce' },
    'zucchini': { aisle: 'Produce', plural: 'zucchinis' },
    'fresh mint': { aisle: 'Produce' },
    'basil': { aisle: 'Produce' },
    'bananas': { aisle: 'Produce' },
    'chicken breasts': { aisle: 'Meat & fish' },
    'salami': { aisle: 'Meat & fish' },
    'beef chuck': { aisle: 'Meat & fish' },
    'chicken drumsticks': { aisle: 'Meat & fish' },
    'white fish': { aisle: 'Meat & fish' },
    'milk': { aisle: 'Dairy & chilled' },
    'fresh yeast': { aisle: 'Dairy & chilled' },
    'eggs': { aisle: 'Dairy & chilled' },
    'pecorino': { aisle: 'Dairy & chilled' },
    'ghee': { aisle: 'Dairy & chilled' },
    'hokkien noodles': { aisle: 'Dairy & chilled' },
    'tofu puffs': { aisle: 'Dairy & chilled' },
    'durum flour': { aisle: 'Pantry' },
    'wheat flour': { aisle: 'Pantry' },
    'baking powder': { aisle: 'Pantry' },
    'seeds & oats': { aisle: 'Pantry' },
    'wholemeal flour': { aisle: 'Pantry' },
    'sun-dried tomatoes': { aisle: 'Pantry' },
    'gochujang paste': { aisle: 'Pantry' },
    'semolina flour': { aisle: 'Pantry' },
    'rigatoni': { aisle: 'Pantry' },
    'tomato paste': { aisle: 'Pantry' },
    'risoni': { aisle: 'Pantry' },
    'chicken stock': { aisle: 'Pantry' },
    'ginger garlic paste': { aisle: 'Pantry' },
    'mustard oil': { aisle: 'Pantry' },
    'cashews': { aisle: 'Pantry' },
    'passata': { aisle: 'Pantry' },
    'coconut milk': { aisle: 'Pantry' },
    'tamarind': { aisle: 'Pantry' },
    'desiccated coconut': { aisle: 'Pantry' },
    'brown sugar': { aisle: 'Pantry' },
    'laksa paste': { aisle: 'Pantry' },
    'fish sauce': { aisle: 'Pantry' },
    'rice vermicelli': { aisle: 'Pantry' },
    'soy sauce': { aisle: 'Pantry' },
    'chilli paste': { aisle: 'Pantry' },
    'crispy shallots': { aisle: 'Pantry' },
    'butter beans': { aisle: 'Pantry' },
    'wholegrain mustard': { aisle: 'Pantry' },
    'sesame seeds': { aisle: 'Pantry' },
    'black vinegar': { aisle: 'Pantry' },
    'chilli crisp': { aisle: 'Pantry' },
    'dried chillies': { aisle: 'Pantry' },
    'tonka bean': { aisle: 'Spices' },
    'cinnamon': { aisle: 'Spices' },
    'paprika': { aisle: 'Spices' },
    'dried sage': { aisle: 'Spices' },
    'kashmiri chilli powder': { aisle: 'Spices' },
    'turmeric': { aisle: 'Spices' },
    'garam masala': { aisle: 'Spices' },
    'kasuri methi': { aisle: 'Spices' },
    'cardamom pods': { aisle: 'Spices' },
    'cumin seeds': { aisle: 'Spices' },
    'bay leaves': { aisle: 'Spices' },
    'black mustard seeds': { aisle: 'Spices' },
    'cardamom': { aisle: 'Spices' },
    'ground cloves': { aisle: 'Spices' },
    'chilli powder': { aisle: 'Spices' },
    'cinnamon stick': { aisle: 'Spices' },
    'star anise': { aisle: 'Spices' },
    'onion powder': { aisle: 'Spices' },
    'dried thyme': { aisle: 'Spices' },
    'cayenne': { aisle: 'Spices' },
    'allspice': { aisle: 'Spices' },
    'nutmeg': { aisle: 'Spices' },
    'ajwain seeds': { aisle: 'Spices' },
    'coriander seeds': { aisle: 'Spices' },
    'amchur': { aisle: 'Spices' },
    'asafoetida': { aisle: 'Spices' },
    'umami confetti': { aisle: 'Spices' },
    'chipotle chili': { aisle: 'Spices' },
    'fennel': { aisle: 'Produce' },
    'fresh rosemary': { aisle: 'Produce' },
    'spring onions': { aisle: 'Produce' },
    'celery': { aisle: 'Produce' },
    'rhubarb': { aisle: 'Produce' },
    'wood sorrel': { aisle: 'Produce' },
    'fennel sausages': { aisle: 'Meat & fish' },
    'pork mince': { aisle: 'Meat & fish' },
    'beef mince': { aisle: 'Meat & fish' },
    'pork neck': { aisle: 'Meat & fish' },
    'tofu': { aisle: 'Dairy & chilled' },
    'tipo 00 flour': { aisle: 'Pantry' },
    'shaoxing wine': { aisle: 'Pantry' },
    'cornflour': { aisle: 'Pantry' },
    'doubanjiang': { aisle: 'Pantry' },
    'chili oil': { aisle: 'Pantry' },
    'balsamic vinegar': { aisle: 'Pantry' },
    'canned tomatoes': { aisle: 'Pantry' },
    'stock': { aisle: 'Pantry' },
    'pasta': { aisle: 'Pantry' },
    'black olives': { aisle: 'Pantry' },
    'capers': { aisle: 'Pantry' },
    'anchovies': { aisle: 'Pantry' },
    'spaghetti': { aisle: 'Pantry' },
    'white chocolate': { aisle: 'Pantry' },
    'liquorice syrup': { aisle: 'Pantry' },
    'almonds': { aisle: 'Pantry' },
    'icing sugar': { aisle: 'Pantry' },
    'vanilla sugar': { aisle: 'Pantry' },
    'baking soda': { aisle: 'Pantry' },
    'apple juice': { aisle: 'Pantry' },
    'fennel seeds': { aisle: 'Spices' },
    'sichuan peppercorns': { aisle: 'Spices' },
    'five-spice': { aisle: 'Spices' },
    'dried basil': { aisle: 'Spices' },
    'dried oregano': { aisle: 'Spices' },
    'peperoncino': { aisle: 'Spices' },
    'bbq seasoning': { aisle: 'Spices' },
    'liquorice powder': { aisle: 'Spices' },
    'vanilla pod': { aisle: 'Spices' },
    'red wine': { aisle: 'Other' },
    'wood chips': { aisle: 'Other' },
    'apples': { aisle: 'Produce' },
    'mixed nuts': { aisle: 'Pantry' },
    'mixed seeds': { aisle: 'Pantry' },
    'oats': { aisle: 'Pantry' },
    'spelt flakes': { aisle: 'Pantry' },
    'coconut flakes': { aisle: 'Pantry' },
    'jam sugar': { aisle: 'Pantry' },
    'salmon': { aisle: 'Meat & fish' },
    'pointed cabbage': { aisle: 'Produce' },
    'sesame oil': { aisle: 'Pantry' },
    'gochugaru': { aisle: 'Spices' },
    'buttermilk': { aisle: 'Dairy & chilled' },
    'jam': { aisle: 'Pantry' },
    'margarine': { aisle: 'Dairy & chilled' },
    'dark syrup': { aisle: 'Pantry' },
    'potash': { aisle: 'Pantry' },
    'parmesan rind': { aisle: 'Dairy & chilled' },
    'lasagne sheets': { aisle: 'Pantry' },
    'mozzarella': { aisle: 'Dairy & chilled' },
    'blue cheese': { aisle: 'Dairy & chilled' },
    'fresh thyme': { aisle: 'Produce' },
    'burrito pancakes': { aisle: 'Pantry' },
    'cheddar': { aisle: 'Dairy & chilled' },
    'lettuce': { aisle: 'Produce' },
    'rice': { aisle: 'Pantry' },
    'avocados': { aisle: 'Produce', plural: 'avocados' },
    'black beans': { aisle: 'Pantry' },
    'chicken': { aisle: 'Meat & fish' },
    'salt': { aisle: 'Spices', staple: true },
    'black pepper': { aisle: 'Spices', staple: true },
    'sugar': { aisle: 'Pantry', staple: true },
    'olive oil': { aisle: 'Pantry', staple: true },
    'neutral oil': { aisle: 'Pantry', staple: true },
    'water': { aisle: 'Other', staple: true }
  },

  menus: [
    {
      id: 'pita-night',
      name: 'Pita night',
      intro: 'Warm homemade pitas with spiced chicken, crispy chickpeas and three things to spoon on. Everyone builds their own.',
      tags: ['pita', 'sharing', 'weekend'],
      items: [
        { id: 'pita-bread', servings: 4 },
        { id: 'spiced-chicken', servings: 4 },
        { id: 'crispy-chickpeas', servings: 4 },
        { id: 'baba-ganoush', servings: 4 },
        { id: 'tzatziki', servings: 4 },
        { id: 'chili-mayo', servings: 4 }
      ]
    },
    {
      id: 'curry-night',
      name: 'Curry night',
      intro: 'Chicken tikka masala and a South Indian eggplant curry, with naan from the pan and a sharp smacked cucumber salad.',
      tags: ['curry', 'sharing', 'weekend'],
      items: [
        { id: 'tikka-masala', servings: 6 },
        { id: 'eggplant-curry', servings: 4 },
        { id: 'naan', servings: 4 },
        { id: 'smacked-cucumber', servings: 4 }
      ]
    },
    {
      id: 'salmon-two-salads',
      name: 'Butterfly salmon & two salads',
      intro: 'Butter-fried butterfly salmon with the roast carrot and beet salad and a fresh Asian coleslaw.',
      tags: ['fish', 'fresh'],
      items: [
        { id: 'butterfly-salmon', servings: 4 },
        { id: 'roast-salad', servings: 4 },
        { id: 'asian-coleslaw', servings: 4 }
      ]
    },
    {
      id: 'gnocchi-roast-salad',
      name: 'Gnocchi & roast salad',
      intro: 'Pan-fried gnocchi in a lemony spinach cream, next to a roast carrot and beet salad that happily waits.',
      tags: ['vegetarian', 'comforting'],
      items: [
        { id: 'roast-salad', servings: 4 },
        { id: 'gnocchi', servings: 2 }
      ]
    },
    {
      id: 'burritos',
      name: 'Burritos',
      intro: 'Slow-simmered refried beans, a fresh pico de gallo and smoky pan-fried chicken, rolled up with lime rice, cheddar, salad and avocado, then toasted golden in the pan.',
      tags: ['burrito', 'mexican', 'sharing', 'weekend'],
      items: [
        { id: 'burrito-assembly', servings: 6 },
        { id: 'refried-beans', servings: 6 },
        { id: 'pico-de-gallo', servings: 6 },
        { id: 'mexi-chicken', servings: 6 }
      ]
    }
  ],

  recipes: [
    /* ---------------------------------------------------------------- */
    {
      id: 'roast-salad',
      name: 'Roast carrot & beet salad',
      color: 'sage',
      servings: 4,
      tags: ['fresh', 'vegetarian', 'make-ahead', 'for a crowd', 'salad'],
      intro: 'Sweet roasted roots with broad beans, salty feta, toasted walnuts and a sharp mustard vinaigrette. Built to wait, so it is the dish you finish first.',
      ingredients: [
        { key: 'carrots', qty: 4, unit: '', name: 'big carrot', plural: 'big carrots' },
        { key: 'beetroot', qty: 2, unit: '', name: 'big beet', plural: 'big beets' },
        { id: 'oil-roast', key: 'olive oil', qty: 2, unit: 'tbsp' },
        { key: "za'atar", qty: 2, unit: 'tsp' },
        { key: 'broad beans', qty: 1, unit: 'can' },
        { key: 'feta', qty: 150, unit: 'g' },
        { key: 'walnuts', qty: 50, unit: 'g' },
        { id: 'oil-dress', key: 'olive oil', qty: 4, unit: 'tbsp' },
        { key: 'cider vinegar', qty: 2, unit: 'tbsp' },
        { key: 'dijon mustard', qty: 1, unit: 'tbsp', name: 'Dijon' },
        { key: 'honey', qty: 1, unit: 'tsp' },
        { key: 'shallot', qty: 1, unit: '', name: 'small shallot', plural: 'small shallots' },
        { key: 'salt', qty: null },
        { key: 'black pepper', qty: null }
      ],
      steps: [
        { id: 'preheat', title: 'Preheat oven', text: 'Preheat the oven to 200 °C.', equipment: 'oven', duration: 10, hands: 'none' },
        { id: 'cut', title: 'Cut the roots', text: 'Peel and cut {carrots} and {beetroot} into chunks. Dress with {oil-roast}, salt and pepper.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'roast', title: 'Roast', text: 'Roast the carrots and beets for 45 min.', equipment: 'oven', duration: 45, hands: 'none', after: ['preheat', 'cut'] },
        { id: 'walnuts', title: 'Toast walnuts', text: '{walnuts}, dry pan, medium, 10 min. Shake every 2 min. Done when fragrant.', equipment: 'pan', duration: 10, hands: 'light', holds: 60 },
        { id: 'feta-beans', title: 'Feta & beans', text: 'Crumble {feta}. Drain and rinse {broad beans}.', equipment: 'board', duration: 3, hands: 'full' },
        { id: 'vinaigrette', title: 'Vinaigrette', text: 'Whisk {oil-dress}, {cider vinegar}, {dijon mustard}, {honey}, {shallot} finely chopped, salt and pepper.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'zaatar', title: 'Za\'atar & finish roasting', text: 'Scatter {za\'atar} over the roots and roast 10 min more.', equipment: 'oven', duration: 10, hands: 'none', after: ['roast'] },
        { id: 'toss', title: 'Toss the salad', text: 'Toss the warm roast veg with beans, feta and vinaigrette. Walnuts on top.', equipment: 'board', duration: 3, hands: 'full', after: ['zaatar', 'walnuts', 'vinaigrette', 'feta-beans'], holds: 20 }
      ],
      notes: [
        { title: 'Big chunks, high heat', text: 'Even-sized chunks finish together. A long roast at 200 °C caramelises the natural sugars in carrots and beets.' },
        { title: 'Dress it warm', text: 'Warm vegetables soak up the vinaigrette instead of just being coated by it, and the feta softens slightly.' },
        { title: 'Walnuts any time', text: 'Toasted in a dry pan they keep for an hour, so do them whenever a pan and your hands are free.' },
        { title: 'The dish that waits', text: 'It holds 20+ minutes at room temperature, which is why it is finished before anything that must be eaten hot.' }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'gnocchi',
      cuisine: 'italian',
      name: 'Creamy lemon gnocchi',
      color: 'clay',
      servings: 2,
      tags: ['comforting', 'quick', 'vegetarian', 'weeknight', 'pasta'],
      intro: 'Shop-bought gnocchi fried golden in butter, under a quick fresh spinach, pea and cream sauce lifted with lemon and parmesan.',
      ingredients: [
        { key: 'gnocchi', qty: 350, unit: 'g' },
        { id: 'butter-pan', key: 'butter', qty: 2, unit: 'tbsp' },
        { id: 'butter-sauce', key: 'butter', qty: 1, unit: 'tbsp' },
        { key: 'garlic', qty: 2, unit: 'clove' },
        { key: 'chili flakes', qty: 1, unit: 'pinch' },
        { key: 'spinach', qty: 150, unit: 'g', name: 'fresh spinach' },
        { key: 'peas', qty: 1, unit: 'dl', name: 'frozen peas' },
        { key: 'white wine', qty: 0.5, unit: 'dl' },
        { key: 'cream', qty: 1, unit: 'dl' },
        { key: 'lemon', qty: 1, unit: '', note: 'zest and juice' },
        { key: 'parmesan', qty: [30, 40], unit: 'g' }
      ],
      steps: [
        { id: 'prep', title: 'Sauce prep', text: 'Chop {garlic}. Zest {lemon}. Grate {parmesan}. Roughly chop {spinach}.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'heat', title: 'Heat pan', text: 'Medium, {butter-pan}.', equipment: 'pan', duration: 2, hands: 'none' },
        { id: 'fry', title: 'Fry gnocchi', text: '{gnocchi} in. Toss every 2 min. Done when golden on two sides.', equipment: 'pan', duration: 9, hands: 'light', after: ['heat'] },
        { id: 'base', title: 'Sauce base', text: 'Medium. {butter-sauce}, garlic and {chili flakes} 10 s, spinach in until wilted, about 1 min, {peas}.', equipment: 'saucepan', duration: 2, hands: 'full', after: ['prep'] },
        { id: 'reduce', title: 'Wine & cream', text: 'High. {white wine}, boil. {cream}, boil. Taste.', equipment: 'saucepan', duration: 3, hands: 'full', after: ['base'] },
        { id: 'finish', title: 'Finish sauce', text: 'Off the heat. Zest and parmesan in.', equipment: 'saucepan', duration: 1, hands: 'full', after: ['reduce'] },
        { id: 'serve', title: 'Serve', text: 'Lemon juice over the gnocchi, sauce over, serve.', equipment: 'pan', duration: 1, hands: 'full', after: ['fry', 'finish'] }
      ],
      notes: [
        { title: 'No boiling', text: 'Packet gnocchi fried straight from the bag get a crisp crust and stay soft inside. Leave them alone between tosses so they colour.' },
        { title: 'Wilt, don\'t stew', text: 'Fresh spinach only needs a minute in the butter. Longer and it releases water that thins the cream.' },
        { title: 'Wine before cream', text: 'Boiling the wine first cooks off the alcohol and leaves acidity. The cream only needs a quick boil to thicken.' },
        { title: 'Parmesan off the heat', text: 'Added off the heat it melts smoothly instead of turning grainy. Zest last keeps it bright.' }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'pita-bread',
      name: 'Pita breads',
      color: 'birch',
      servings: 4,
      yields: '8 pitas',
      tags: ['pita', 'bread', 'baking', 'weekend'],
      intro: 'Soft pocket breads with a little durum for bite. Pressed out by hand, never rolled, so they puff up hollow in a hot oven.',
      source: { name: 'Arla', url: 'https://www.arla.dk/opskrifter/pitabrod/' },
      ingredients: [
        { key: 'milk', qty: 1.5, unit: 'dl' },
        { key: 'water', qty: 1.5, unit: 'dl' },
        { key: 'fresh yeast', qty: 25, unit: 'g' },
        { key: 'sugar', qty: 0.5, unit: 'tsp' },
        { key: 'salt', qty: 0.5, unit: 'tsp', name: 'coarse salt' },
        { key: 'durum flour', qty: 90, unit: 'g' },
        { key: 'wheat flour', qty: 345, unit: 'g' }
      ],
      steps: [
        { id: 'warm', title: 'Warm the liquid', text: 'Warm {milk} and {water} until finger-warm.', equipment: 'saucepan', duration: 3, hands: 'full' },
        { id: 'dough', title: 'Make the dough', text: 'Pour into a bowl and stir in {fresh yeast}. Add {sugar}, {salt}, {durum flour} and about half the {wheat flour}. Beat well, then work in the rest of the flour a little at a time until the dough lets go of the bowl.', equipment: 'board', duration: 10, hands: 'full', after: ['warm'] },
        { id: 'rise', title: 'Rise', text: 'Cover and let rise for at least 30 min.', equipment: 'counter', duration: 30, hands: 'none', after: ['dough'], holds: 30 },
        { id: 'balls', title: 'Shape balls', text: 'Divide into 8 pieces and shape them into balls.', equipment: 'board', duration: 5, hands: 'full', after: ['rise'] },
        { id: 'rest', title: 'Rest', text: 'Cover and rest for at least 15 min.', equipment: 'counter', duration: 15, hands: 'none', after: ['balls'], holds: 15 },
        { id: 'preheat', title: 'Preheat oven', text: '250 °C, conventional (top and bottom heat).', equipment: 'oven', duration: 15, hands: 'none' },
        { id: 'press', title: 'Press out', text: 'Gently press each ball flat with your hands to about 12 cm. No rolling pin. Lay them on trays lined with baking paper.', equipment: 'board', duration: 5, hands: 'full', after: ['rest'] },
        { id: 'bake', title: 'Bake', text: 'One tray at a time in the middle of the oven, about 7 min, until puffed and hollow. Keep the baked ones in a tea towel.', equipment: 'oven', duration: 14, hands: 'light', after: ['press', 'preheat'], holds: 30 }
      ],
      notes: [
        { title: 'Your changes', text: '90 g durum and 345 g wheat flour (Arla uses 60 g durum and 375 g pizza flour). Two rests: at least 30 min before dividing, then at least 15 min as balls. Pressed by hand instead of flattened and left to rise on the tray.' },
        { title: 'Press, don\'t roll', text: 'A rolling pin squeezes out the gas and can seal the layers together, so the pitas may not puff. Pressing by hand keeps the air in.' },
        { title: 'Why they puff', text: 'At 250 °C the water in the dough turns to steam faster than the crust can stretch, and it blows the bread apart into a pocket.' },
        { title: 'Freeze a batch', text: 'They freeze well. Warm them in a toaster or the oven before serving.' }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'spiced-chicken',
      draft: true,
      name: 'Spiced fried chicken',
      color: 'fjord',
      servings: 4,
      tags: ['pita', 'chicken', 'spicy', 'weeknight'],
      intro: 'Chicken thigh strips in a smoky paprika and cumin rub, fried hard so the edges char.',
      ingredients: [
        { key: 'chicken thighs', qty: 600, unit: 'g', name: 'boneless chicken thighs' },
        { key: 'smoked paprika', qty: 2, unit: 'tsp' },
        { key: 'ground cumin', qty: 1, unit: 'tsp' },
        { key: 'ground coriander', qty: 1, unit: 'tsp' },
        { key: 'garlic powder', qty: 1, unit: 'tsp' },
        { key: 'salt', qty: 1, unit: 'tsp' },
        { key: 'neutral oil', qty: 2, unit: 'tbsp', name: 'oil' },
        { key: 'lemon', qty: 0.5, unit: '' }
      ],
      steps: [
        { id: 'rub', title: 'Spice the chicken', text: 'Cut {chicken thighs} into strips. Toss with {smoked paprika}, {ground cumin}, {ground coriander}, {garlic powder}, {salt} and {neutral oil}.', equipment: 'board', duration: 6, hands: 'full' },
        { id: 'marinate', title: 'Marinate', text: 'At least 20 min, or up to a day in the fridge.', equipment: 'counter', duration: 20, hands: 'none', after: ['rub'], holds: 240 },
        { id: 'fry', title: 'Fry chicken', text: 'High heat, in two batches, 4–5 min per side until charred at the edges and cooked through. Squeeze {lemon} over.', equipment: 'pan', duration: 12, hands: 'light', after: ['marinate'], holds: 10 }
      ],
      notes: [
        { title: 'Thighs, not breast', text: 'Thigh meat has more fat, so it stays juicy at the high heat you need for charring.' },
        { title: 'Do not crowd', text: 'Too much chicken in the pan and it steams instead of browning. Two batches, and leave it alone until it releases.' },
        { title: 'Oil in the rub', text: 'Spices are fat-soluble. Oil in the marinade carries their flavour into the meat and stops them burning.' }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'crispy-chickpeas',
      draft: true,
      name: "Crispy za'atar chickpeas",
      color: 'ochre',
      servings: 4,
      tags: ['pita', 'vegetarian', 'quick', 'crunchy'],
      intro: "Pan-roasted chickpeas, crisp outside and creamy within, tossed in za'atar and smoked paprika.",
      ingredients: [
        { key: 'chickpeas', qty: 1, unit: 'can', note: '400 g' },
        { key: 'olive oil', qty: 3, unit: 'tbsp' },
        { key: "za'atar", qty: 2, unit: 'tsp' },
        { key: 'smoked paprika', qty: 1, unit: 'tsp' },
        { key: 'salt', qty: null }
      ],
      steps: [
        { id: 'dry', title: 'Dry chickpeas', text: 'Drain, rinse and pat {chickpeas} very dry in a tea towel. Pop off loose skins.', equipment: 'board', duration: 4, hands: 'full' },
        { id: 'fry', title: 'Crisp chickpeas', text: 'Medium-high, {olive oil}. Fry, shaking every 2 min, until golden and rattling.', equipment: 'pan', duration: 12, hands: 'light', after: ['dry'], holds: 60 },
        { id: 'season', title: 'Season', text: "Off the heat. Toss with {za'atar}, {smoked paprika} and salt.", equipment: 'pan', duration: 1, hands: 'full', after: ['fry'], holds: 60 }
      ],
      notes: [
        { title: 'Dry means crisp', text: 'Any water on the chickpeas turns to steam and keeps them soft. Dry them properly.' },
        { title: 'Spices last', text: "Za'atar and paprika burn fast. Add them off the heat; the oil left in the pan is enough to make them stick." }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'baba-ganoush',
      draft: true,
      name: 'Baba ganoush',
      color: 'heather',
      servings: 4,
      tags: ['pita', 'dip', 'vegetarian', 'make-ahead', 'smoky'],
      intro: 'Smoky charred eggplant beaten with tahini, garlic and lemon.',
      ingredients: [
        { key: 'eggplant', qty: 2, unit: '', name: 'large eggplant', plural: 'large eggplants' },
        { key: 'tahini', qty: 3, unit: 'tbsp' },
        { key: 'garlic', qty: 1, unit: 'clove' },
        { key: 'lemon', qty: 0.5, unit: '' },
        { key: 'olive oil', qty: 2, unit: 'tbsp' },
        { key: 'smoked paprika', qty: 1, unit: 'pinch' },
        { key: 'flat-leaf parsley', qty: 0.5, unit: 'bunch', name: 'parsley' },
        { key: 'salt', qty: null }
      ],
      steps: [
        { id: 'char', title: 'Char eggplants', text: 'Prick {eggplant} with a fork. Char in a dry grill pan on high (or over a gas flame), turning every 5 min, until black and collapsed.', equipment: 'pan', duration: 25, hands: 'light', holds: 120 },
        { id: 'cool', title: 'Cool & drain', text: 'Split open in a colander so the bitter juices run out.', equipment: 'counter', duration: 10, hands: 'none', after: ['char'] },
        { id: 'mix', title: 'Mix the dip', text: 'Scoop out the flesh and chop finely. Beat in {tahini}, {garlic} grated, juice of {lemon}, {olive oil} and salt. Top with {smoked paprika} and {flat-leaf parsley}.', equipment: 'board', duration: 6, hands: 'full', after: ['cool'], holds: 180 }
      ],
      notes: [
        { title: 'Burn it on purpose', text: 'The skin has to blacken completely. That is where the smoke comes from, and you throw the skin away.' },
        { title: 'Drain the juices', text: 'The liquid that runs out is bitter and watery. Letting it go makes the dip thicker and sweeter.' },
        { title: 'Better tomorrow', text: 'It keeps for days in the fridge and the flavour settles. Easy to make ahead.' }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'tzatziki',
      draft: true,
      name: 'Tzatziki',
      color: 'sage',
      servings: 4,
      tags: ['pita', 'dip', 'vegetarian', 'fresh', 'make-ahead'],
      intro: 'Thick yogurt with squeezed cucumber, garlic and dill. Cool against the spice.',
      ingredients: [
        { key: 'cucumber', qty: 0.5, unit: '' },
        { key: 'greek yogurt', qty: 3, unit: 'dl', name: 'Greek yogurt (10%)' },
        { key: 'garlic', qty: 1, unit: 'clove' },
        { key: 'fresh dill', qty: 0.5, unit: 'bunch', name: 'dill' },
        { key: 'olive oil', qty: 1, unit: 'tbsp' },
        { key: 'salt', qty: null }
      ],
      steps: [
        { id: 'grate', title: 'Grate cucumber', text: 'Coarsely grate {cucumber}, toss with a pinch of salt, tip into a sieve.', equipment: 'board', duration: 3, hands: 'full' },
        { id: 'drain', title: 'Drain', text: 'Leave the cucumber to drain.', equipment: 'counter', duration: 10, hands: 'none', after: ['grate'] },
        { id: 'mix', title: 'Mix tzatziki', text: 'Squeeze the cucumber dry. Stir into {greek yogurt} with {garlic} grated, {fresh dill} chopped and {olive oil}. Salt to taste.', equipment: 'board', duration: 3, hands: 'full', after: ['drain'], holds: 180 }
      ],
      notes: [
        { title: 'Salt, wait, squeeze', text: 'Salt pulls the water out of the cucumber. Squeezed dry, it keeps the tzatziki thick instead of soupy.' },
        { title: 'Use thick yogurt', text: '10% Greek yogurt holds its body. Thin yogurt goes runny once the cucumber is in.' }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'chili-mayo',
      name: 'Chili mayo',
      color: 'clay',
      servings: 4,
      tags: ['pita', 'dip', 'quick', 'spicy'],
      intro: 'Smoky chipotle mayo with umami confetti. Two minutes, then adjust to taste.',
      ingredients: [
        { key: 'mayonnaise', qty: 4, unit: 'tbsp', name: 'mayo' },
        { key: 'salt', qty: 1, unit: 'tsp' },
        { key: 'umami confetti', qty: 1, unit: 'tsp' },
        { key: 'chipotle chili', qty: 2, unit: 'tsp' }
      ],
      steps: [
        { id: 'mix', title: 'Stir chili mayo', text: 'Stir {mayonnaise} with {salt}, {umami confetti} and {chipotle chili}. Taste and adjust.', equipment: 'board', duration: 2, hands: 'full', holds: 240 }
      ],
      notes: [
        { title: 'Adjust to taste', text: 'Start with the amounts here, taste, then add more chipotle for heat and smoke or more salt to sharpen it.' }
      ]
    },
    /* ================================================================ */
    /* Breads                                                             */
    /* ================================================================ */
    {
      id: 'naan',
      cuisine: 'indian',
      name: 'Naan breads',
      color: 'birch',
      servings: 4,
      yields: '4 naans',
      tags: ['bread', 'curry', 'quick', 'vegetarian'],
      intro: 'Yeast-free naan with yogurt, cooked in a dry pan. Brush with garlic and parsley butter if you like.',
      source: { name: 'Arla', url: 'https://www.arla.dk/opskrifter/indisk-naanbrod/' },
      ingredients: [
        { key: 'wheat flour', qty: 375, unit: 'g' },
        { key: 'baking powder', qty: 1, unit: 'tsp' },
        { key: 'sugar', qty: 1, unit: 'tsp' },
        { key: 'salt', qty: 0.5, unit: 'tsp', name: 'coarse salt' },
        { key: 'water', qty: 1, unit: 'dl' },
        { key: 'greek yogurt', qty: 1, unit: 'dl', name: 'Greek yogurt' },
        { key: 'olive oil', qty: 1, unit: 'tbsp' },
        { key: 'flat-leaf parsley', qty: 0.5, unit: 'bunch', name: 'parsley', note: 'for garlic naan' },
        { key: 'garlic', qty: 2, unit: 'clove', note: 'for garlic naan' },
        { key: 'butter', qty: 20, unit: 'g', note: 'for garlic naan' }
      ],
      steps: [
        { id: 'mix', title: 'Make the dough', text: 'Mix {wheat flour}, {baking powder}, {sugar} and {salt}, keeping a little flour back. Add {water}, {greek yogurt} and {olive oil} and bring it together, adding the rest of the flour if it is sticky.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'rest', title: 'Rest', text: 'Cover and leave on the counter for about 10 min.', equipment: 'counter', duration: 10, hands: 'none', after: ['mix'] },
        { id: 'shape', title: 'Shape', text: 'Divide into 4 and press each into a round flat bread with your hands.', equipment: 'board', duration: 4, hands: 'full', after: ['rest'] },
        { id: 'butter', title: 'Garlic butter', text: 'Optional: melt {butter} and stir in {garlic} finely chopped and {flat-leaf parsley} roughly chopped.', equipment: 'board', duration: 3, hands: 'full', holds: 60 },
        { id: 'fry', title: 'Cook the naans', text: 'Dry pan, medium heat, 3–4 min per side. Keep the cooked ones warm under a tea towel.', equipment: 'pan', duration: 16, hands: 'light', after: ['shape'], holds: 15 },
        { id: 'brush', title: 'Brush & serve', text: 'Brush with the garlic butter and serve warm.', equipment: 'board', duration: 1, hands: 'full', after: ['fry', 'butter'] }
      ],
      notes: [
        { title: 'Yogurt for softness', text: 'The acid in yogurt makes the dough stretchy and keeps the bread soft. Buttermilk or milk with a squeeze of lemon also work.' },
        { title: 'Oven option', text: 'Instead of the pan: 250 °C with a tray heating inside, slide the naans on with the baking paper and bake 6–7 min.' },
        { title: 'Keep it a bit sticky', text: 'Too much flour makes dry naan. Stop adding flour once the dough holds together.' }
      ]
    },

    {
      id: 'cold-rise-buns',
      batch: true,
      name: 'Cold-rise buns',
      color: 'ochre',
      servings: 6,
      yields: '12–14 buns',
      tags: ['bread', 'breakfast', 'baking', 'make-ahead', 'weekend'],
      intro: 'No-knead breakfast buns. Stir the dough together in five minutes the night before, then shape with two spoons and bake in the morning.',
      source: { name: 'Cathrine Brandt', url: 'https://www.cathrinebrandt.dk/de-bedste-og-nemmeste-koldhaevede-boller/' },
      ingredients: [
        { key: 'water', qty: 500, unit: 'g', name: 'cold water' },
        { key: 'fresh yeast', qty: 5, unit: 'g' },
        { key: 'honey', qty: 1, unit: 'tbsp', name: 'honey or sugar' },
        { key: 'seeds & oats', qty: 100, unit: 'g', name: 'mixed seeds, kernels and oats', note: 'e.g. linseed, sunflower seeds, oats' },
        { key: 'wholemeal flour', qty: 150, unit: 'g' },
        { key: 'wheat flour', qty: 350, unit: 'g', note: 'ideally fine Øland wheat' },
        { key: 'olive oil', qty: 2, unit: 'tbsp', note: 'optional' },
        { key: 'salt', qty: 10, unit: 'g' }
      ],
      steps: [
        { id: 'mix', title: 'Stir the dough', text: 'Stir {water}, {fresh yeast} and {honey} until the yeast dissolves. Add {seeds & oats}, {wholemeal flour}, {wheat flour}, {olive oil} and {salt} and stir until no dry flour is left. Cover tightly.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'start', title: 'Kick-start', text: 'Leave at room temperature for 45–60 min so the yeast gets going.', equipment: 'counter', duration: 50, hands: 'none', after: ['mix'] },
        { id: 'cold', title: 'Cold rise', text: 'In the fridge overnight, 8–20 hours.', equipment: 'counter', duration: 480, hands: 'none', after: ['start'], holds: 600 },
        { id: 'preheat', title: 'Preheat oven', text: '250 °C, top and bottom heat, for 45 min with a baking steel, stone or tray inside, and an empty tray on the shelf below. Boil a litre of water.', equipment: 'oven', duration: 45, hands: 'none' },
        { id: 'shape', title: 'Shape with spoons', text: 'Scoop the dough into buns with two wet spoons onto baking paper.', equipment: 'board', duration: 6, hands: 'full', after: ['cold'] },
        { id: 'steam', title: 'Bake with steam', text: 'Slide the buns onto the hot steel, pour the boiling water into the tray below and shut the door. 5–8 min at 220 °C.', equipment: 'oven', duration: 7, hands: 'light', after: ['shape', 'preheat'] },
        { id: 'finish', title: 'Bake to golden', text: 'Take out the water tray, turn up to 250 °C and bake about 10 min more until well golden. Cool on a rack.', equipment: 'oven', duration: 10, hands: 'light', after: ['steam'], holds: 60 }
      ],
      notes: [
        { title: 'Time does the kneading', text: 'A wet dough and a long, cold rise develop the gluten on their own, so there is no kneading at all.' },
        { title: 'Only 5 g yeast', text: 'It is meant to be that little. The overnight rise does the work and gives a fuller flavour.' },
        { title: 'Heat and steam', text: 'A well-heated steel or tray gives the buns the jolt of heat they need to rise. Steam keeps the crust soft at first so they can expand, then the dry finish makes it crisp.' },
        { title: 'Flat buns?', text: 'Usually flour that can\'t take this much water. Use a strong wheat flour, or hold back a little water.' }
      ]
    },

    /* ================================================================ */
    /* Breakfast                                                          */
    /* ================================================================ */
    {
      id: 'tonka-pancakes',
      name: 'Banana & tonka pancakes',
      color: 'heather',
      servings: 2,
      tags: ['breakfast', 'sweet', 'quick', 'vegetarian', 'weekend'],
      intro: 'Thick banana pancakes scented with a whole grated tonka bean and a little cinnamon.',
      ingredients: [
        { key: 'tonka bean', qty: 1, unit: '', name: 'whole tonka bean', plural: 'whole tonka beans', note: 'grated' },
        { key: 'milk', qty: 1.8, unit: 'dl' },
        { key: 'eggs', qty: 1, unit: '', name: 'egg', plural: 'eggs' },
        { id: 'butter-batter', key: 'butter', qty: 2, unit: 'tbsp', note: 'melted' },
        { key: 'bananas', qty: 2, unit: '', name: 'banana', plural: 'bananas' },
        { key: 'wheat flour', qty: 120, unit: 'g' },
        { key: 'salt', qty: 1, unit: 'pinch' },
        { key: 'sugar', qty: 1, unit: 'tsp' },
        { key: 'cinnamon', qty: 0.5, unit: 'tsp' },
        { key: 'baking powder', qty: 2, unit: 'tsp' },
        { id: 'butter-pan', key: 'butter', qty: null, name: 'butter for frying' }
      ],
      steps: [
        { id: 'melt', title: 'Melt butter', text: 'Melt {butter-batter}.', equipment: 'microwave', duration: 1, hands: 'none' },
        { id: 'batter', title: 'Mix the batter', text: 'Mash {bananas}. Grate in {tonka bean}. Mix in {milk}, {eggs}, the melted butter, {wheat flour}, {salt}, {sugar}, {cinnamon} and {baking powder}.', equipment: 'board', duration: 6, hands: 'full', after: ['melt'] },
        { id: 'fry', title: 'Fry', text: 'Fry in {butter-pan} over medium heat, in batches. Flip when bubbles appear on top.', equipment: 'pan', duration: 15, hands: 'light', after: ['batter'] }
      ],
      notes: [
        { title: 'Tonka', text: 'Tonka tastes like vanilla, almond and cherry together. Grate it on a fine grater like nutmeg.' }
      ]
    },

    /* ================================================================ */
    /* Pasta & one-pots                                                   */
    /* ================================================================ */
    {
      id: 'gochujang-pasta',
      name: 'Gochujang pasta',
      color: 'clay',
      servings: 4,
      tags: ['pasta', 'chicken', 'spicy', 'weeknight', 'comforting'],
      intro: 'Rigatoni in a creamy, gently spicy gochujang sauce with chicken thighs, sun-dried tomatoes and pecorino.',
      source: { name: 'Andy Cooks', url: 'https://www.andy-cooks.com/blogs/recipes/gochujang-pasta' },
      ingredients: [
        { key: 'chicken thighs', qty: 4, unit: '', name: 'chicken thigh fillet', plural: 'chicken thigh fillets', note: 'thinly sliced' },
        { key: 'shallot', qty: 2, unit: '', name: 'shallot', plural: 'shallots' },
        { key: 'garlic', qty: 4, unit: 'clove' },
        { key: 'olive oil', qty: 2, unit: 'tbsp' },
        { key: 'salt', qty: null },
        { key: 'butter', qty: 1.5, unit: 'tbsp' },
        { key: 'sun-dried tomatoes', qty: 100, unit: 'g', name: 'sun-dried tomato strips' },
        { key: 'gochujang paste', qty: 2, unit: 'tbsp', name: 'gochujang' },
        { key: 'cream', qty: 1.5, unit: 'dl' },
        { key: 'rigatoni', qty: 500, unit: 'g' },
        { key: 'pecorino', qty: 100, unit: 'g' }
      ],
      steps: [
        { id: 'prep', title: 'Prep', text: 'Thinly slice {chicken thighs} and {shallot}. Grate {garlic} and {pecorino}.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'boil', title: 'Boil water', text: 'A large pot of well-salted water on to boil.', equipment: 'pot', duration: 10, hands: 'none' },
        { id: 'soften', title: 'Shallots & garlic', text: 'Heat {olive oil} in a large sauté pan. Shallots and garlic in for 3–4 min, until soft and just browning.', equipment: 'pan', duration: 4, hands: 'full', after: ['prep'] },
        { id: 'chicken', title: 'Chicken', text: 'Add the chicken and {butter}, season, and cook 3–4 min. Add {sun-dried tomatoes}.', equipment: 'pan', duration: 4, hands: 'full', after: ['soften'] },
        { id: 'sauce', title: 'Gochujang & cream', text: 'Stir in {gochujang paste} and cook 7–8 min, then stir in {cream}.', equipment: 'pan', duration: 8, hands: 'light', after: ['chicken'] },
        { id: 'pasta', title: 'Cook rigatoni', text: '{rigatoni} for 9–10 min. Save about 2.5 dl pasta water, then drain.', equipment: 'pot', duration: 10, hands: 'light', after: ['boil'] },
        { id: 'toss', title: 'Toss & serve', text: 'Pasta, pecorino and the saved pasta water into the sauce. Toss well and serve.', equipment: 'pan', duration: 2, hands: 'full', after: ['sauce', 'pasta'] }
      ],
      notes: [
        { title: 'Your note: mushrooms', text: 'Add the same amount of pan-fried mushrooms as chicken. It may then need a dash of milk along with the cream.' },
        { title: 'Pasta water', text: 'The starchy water helps the cream, gochujang and pecorino turn into a glossy sauce that clings to the rigatoni.' }
      ]
    },

    {
      id: 'chicken-risoni',
      name: 'One-pot chicken risoni',
      color: 'fjord',
      servings: 4,
      tags: ['pasta', 'chicken', 'one-pot', 'weeknight', 'comforting'],
      intro: 'Creamy tomato risoni (orzo) with chickpeas and spinach, cooked in one pan under golden chicken and crispy salami.',
      source: { name: 'RecipeTin Eats', url: 'https://www.recipetineats.com/one-pot-chicken-risoni-with-crispy-salami/' },
      ingredients: [
        { key: 'chicken breasts', qty: 2, unit: '', name: 'large chicken breast', plural: 'large chicken breasts', note: 'about 250 g each' },
        { id: 'spice-salt', key: 'salt', qty: 0.5, unit: 'tsp' },
        { id: 'spice-pepper', key: 'black pepper', qty: 0.25, unit: 'tsp' },
        { key: 'garlic powder', qty: 0.5, unit: 'tsp' },
        { key: 'paprika', qty: 0.75, unit: 'tsp' },
        { key: 'dried sage', qty: 0.25, unit: 'tsp', note: 'optional' },
        { key: 'olive oil', qty: 0.5, unit: 'tbsp' },
        { key: 'salami', qty: 100, unit: 'g', name: 'salami stick' },
        { key: 'garlic', qty: 2, unit: 'clove' },
        { key: 'onion', qty: 0.5, unit: '', name: 'onion', plural: 'onions' },
        { key: 'white wine', qty: 0.6, unit: 'dl', name: 'dry white wine', note: 'optional' },
        { key: 'tomato paste', qty: 4, unit: 'tbsp' },
        { key: 'risoni', qty: 3, unit: 'dl', name: 'risoni (orzo)', note: 'about 250 g' },
        { key: 'chickpeas', qty: 1, unit: 'can', note: 'drained' },
        { key: 'chicken stock', qty: 7.5, unit: 'dl' },
        { key: 'salt', qty: 0.5, unit: 'tsp' },
        { key: 'black pepper', qty: 0.25, unit: 'tsp' },
        { key: 'cream', qty: 1.75, unit: 'dl' },
        { key: 'parmesan', qty: 30, unit: 'g' },
        { key: 'spinach', qty: 150, unit: 'g', name: 'baby spinach' },
        { key: 'sun-dried tomatoes', qty: 40, unit: 'g', note: 'optional' },
        { key: 'basil', qty: 2, unit: 'tbsp', name: 'chopped basil', note: 'optional' }
      ],
      steps: [
        { id: 'prep', title: 'Prep', text: 'Cut {salami} into thin batons. Halve {chicken breasts} horizontally into 4 thin steaks and season with {spice-salt}, {spice-pepper}, {garlic powder}, {paprika} and {dried sage}. Chop {onion} and {garlic}. Grate {parmesan}.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'salami', title: 'Crisp salami', text: 'Medium-high, {olive oil}. Fry the salami 2 min, stirring, until crisp. Lift out and leave the fat in the pan.', equipment: 'pan', duration: 2, hands: 'full', after: ['prep'] },
        { id: 'chicken', title: 'Cook chicken', text: '3 min per side in the salami fat until dark golden and just cooked. Rest under foil.', equipment: 'pan', duration: 6, hands: 'light', after: ['salami'] },
        { id: 'rest', title: 'Chicken rests', text: 'Under foil while the risoni cooks.', equipment: 'counter', duration: 14, hands: 'none', after: ['chicken'] },
        { id: 'saute', title: 'Onion & wine', text: 'Onion and garlic 1½ min until translucent. Add {white wine} and let it bubble away, scraping up the golden bits.', equipment: 'pan', duration: 3, hands: 'full', after: ['chicken'] },
        { id: 'risoni', title: 'Add risoni', text: 'Stir in {tomato paste} for 1 min. Add {risoni}, {chickpeas}, {chicken stock}, {salt} and {black pepper}.', equipment: 'pan', duration: 2, hands: 'full', after: ['saute'] },
        { id: 'simmer', title: 'Simmer', text: 'Simmer 8 min, stirring every minute or so. Lower to medium as it thickens.', equipment: 'pan', duration: 8, hands: 'light', after: ['risoni'] },
        { id: 'finish', title: 'Cream & spinach', text: 'Stir in {cream}, most of the parmesan, {spinach} and {sun-dried tomatoes} until the spinach wilts. Off the heat.', equipment: 'pan', duration: 2, hands: 'full', after: ['simmer'] },
        { id: 'serve', title: 'Serve', text: 'Slice the chicken thickly. Risoni into bowls, chicken on top, then the crispy salami, remaining parmesan and {basil}.', equipment: 'board', duration: 2, hands: 'full', after: ['finish', 'rest'] }
      ],
      notes: [
        { title: 'Salami fat is the base', text: 'Crisping the salami first leaves flavoured fat in the pan, which then seasons the chicken and the risoni.' },
        { title: 'Scrape the pan', text: 'The wine dissolves the browned bits from the chicken into the sauce. That is where a lot of the flavour comes from.' },
        { title: 'Stir often', text: 'Risoni cooks in the stock like a risotto. Stirring stops it catching and releases starch that makes it creamy.' }
      ]
    },

    /* ================================================================ */
    /* Curries                                                            */
    /* ================================================================ */
    {
      id: 'tikka-masala',
      cuisine: 'indian',
      name: 'Chicken tikka masala',
      color: 'clay',
      servings: 6,
      tags: ['curry', 'chicken', 'weekend', 'comforting'],
      intro: 'Twice-marinated chicken, charred hard under the grill, then finished in a smooth, buttery tomato and cashew gravy.',
      source: { name: 'Andy Cooks', url: 'https://www.andy-cooks.com/blogs/recipes/chicken-tikka-masala' },
      ingredients: [
        { key: 'chicken thighs', qty: 1000, unit: 'g', name: 'boneless chicken thighs', note: 'in 3 cm pieces' },
        { id: 'ggp-1', key: 'ginger garlic paste', qty: 2, unit: 'tbsp' },
        { id: 'kc-1', key: 'kashmiri chilli powder', qty: 1, unit: 'tsp' },
        { key: 'lemon', qty: 0.5, unit: '', note: 'juice' },
        { id: 'salt-1', key: 'salt', qty: 1, unit: 'tsp' },
        { key: 'mustard oil', qty: 3, unit: 'tbsp' },
        { id: 'ggp-2', key: 'ginger garlic paste', qty: 1, unit: 'tbsp' },
        { id: 'kc-2', key: 'kashmiri chilli powder', qty: 1, unit: 'tsp' },
        { id: 'tur-2', key: 'turmeric', qty: 0.5, unit: 'tsp' },
        { id: 'gm-2', key: 'garam masala', qty: 1, unit: 'tsp' },
        { key: 'ground cumin', qty: 1, unit: 'tsp' },
        { id: 'km-2', key: 'kasuri methi', qty: 1, unit: 'tsp' },
        { id: 'salt-2', key: 'salt', qty: 1, unit: 'tsp' },
        { key: 'greek yogurt', qty: 2, unit: 'tbsp', name: 'Greek yogurt', note: 'heaped' },
        { key: 'ghee', qty: 1, unit: 'tbsp' },
        { key: 'cardamom pods', qty: 4, unit: '', name: 'green cardamom pods' },
        { key: 'cumin seeds', qty: 0.5, unit: 'tsp' },
        { key: 'bay leaves', qty: 2, unit: '', name: 'bay leaves' },
        { key: 'red onion', qty: 2, unit: '', name: 'red onion', plural: 'red onions', note: 'thinly sliced' },
        { id: 'ggp-3', key: 'ginger garlic paste', qty: 2, unit: 'tbsp' },
        { id: 'kc-3', key: 'kashmiri chilli powder', qty: 0.5, unit: 'tsp' },
        { id: 'tur-3', key: 'turmeric', qty: 0.5, unit: 'tsp' },
        { id: 'gm-3', key: 'garam masala', qty: 1, unit: 'tsp' },
        { id: 'km-3', key: 'kasuri methi', qty: 1, unit: 'tsp' },
        { key: 'cashews', qty: 30, unit: 'g', name: 'raw cashews' },
        { key: 'tomatoes', qty: 4, unit: '', name: 'tomato', plural: 'tomatoes', note: 'diced' },
        { key: 'green chillies', qty: [1, 2], unit: '', name: 'green chillies' },
        { key: 'fresh coriander', qty: 1, unit: 'bunch', name: 'coriander', note: 'stalks in the gravy, leaves to serve' },
        { key: 'water', qty: 1.5, unit: 'dl' },
        { key: 'butter', qty: 1.5, unit: 'tbsp' },
        { key: 'cream', qty: 0.3, unit: 'dl' },
        { key: 'honey', qty: 1, unit: 'tsp', note: 'optional' }
      ],
      steps: [
        { id: 'm1', title: 'First marinade', text: 'Mix the chicken with {ggp-1}, {kc-1}, {lemon} juice and {salt-1}.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'm1-rest', title: 'Marinate', text: '30 min, covered.', equipment: 'counter', duration: 30, hands: 'none', after: ['m1'] },
        { id: 'oil', title: 'Smoke the oil', text: 'Heat {mustard oil} in a small pot until it just starts to smoke. Off the heat.', equipment: 'saucepan', duration: 3, hands: 'full' },
        { id: 'oil-cool', title: 'Cool the oil', text: 'Leave to cool to warm, 10–15 min.', equipment: 'saucepan', duration: 12, hands: 'none', after: ['oil'] },
        { id: 'm2', title: 'Second marinade', text: 'Mix {ggp-2}, {kc-2}, {tur-2}, {gm-2}, {ground cumin}, {km-2}, {salt-2} and {greek yogurt}. Stir in the warm (not hot) oil, then the chicken.', equipment: 'board', duration: 4, hands: 'full', after: ['m1-rest', 'oil-cool'] },
        { id: 'm2-rest', title: 'Marinate in the fridge', text: '1–3 hours, up to 6.', equipment: 'counter', duration: 60, hands: 'none', after: ['m2'], holds: 300 },
        { id: 'prep', title: 'Gravy prep', text: 'Slice {red onion}, dice {tomatoes}, trim {green chillies}, wash the {fresh coriander} stalks.', equipment: 'board', duration: 6, hands: 'full' },
        { id: 'infuse', title: 'Bloom whole spices', text: 'Heavy pot, medium heat: {ghee}, {cardamom pods}, {cumin seeds} and {bay leaves}, 3–4 min until fragrant.', equipment: 'pot', duration: 4, hands: 'light', after: ['prep'] },
        { id: 'onions', title: 'Onions', text: 'Onions in with a pinch of salt. About 10 min, stirring often, until soft and starting to caramelise.', equipment: 'pot', duration: 10, hands: 'light', after: ['infuse'] },
        { id: 'spices', title: 'Spices & cashews', text: 'Add {ggp-3}, {kc-3}, {tur-3}, {gm-3}, {km-3} and {cashews}. Stir 1–2 min.', equipment: 'pot', duration: 2, hands: 'full', after: ['onions'] },
        { id: 'tomato', title: 'Tomatoes', text: 'Add the tomatoes, chillies, coriander stalks, a pinch of salt and {water}. Scrape the base.', equipment: 'pot', duration: 2, hands: 'full', after: ['spices'] },
        { id: 'simmer', title: 'Simmer the gravy', text: 'Lid on, medium-low, 30 min until the tomatoes have broken down.', equipment: 'pot', duration: 30, hands: 'none', after: ['tomato'] },
        { id: 'grill-heat', title: 'Heat the grill', text: 'Oven grill (broiler) on its highest setting, or a very hot barbecue.', equipment: 'oven', duration: 10, hands: 'none' },
        { id: 'grill', title: 'Char the chicken', text: 'Chicken on a rack, 2–3 min per side until well charred. It finishes cooking in the sauce.', equipment: 'oven', duration: 6, hands: 'full', after: ['m2-rest', 'grill-heat'] },
        { id: 'blend', title: 'Blend', text: 'Fish out the bay leaves, cool a few minutes, then blend until completely smooth. Careful with the hot liquid.', equipment: 'pot', duration: 4, hands: 'full', after: ['simmer'] },
        { id: 'enrich', title: 'Butter & cream', text: 'Back on low with {butter}, {cream} and {honey} until the butter melts.', equipment: 'pot', duration: 2, hands: 'full', after: ['blend'], holds: 15 },
        { id: 'finish', title: 'Finish the chicken', text: 'Chicken into the sauce. Simmer very gently 5–10 min until cooked through. Keep it low so the sauce doesn\'t split. Salt to taste, coriander leaves on top.', equipment: 'pot', duration: 8, hands: 'light', after: ['enrich', 'grill'] }
      ],
      notes: [
        { title: 'Two marinades', text: 'The first, acidic one seasons the meat. The second, with yogurt and spices, clings to it and chars under the grill.' },
        { title: 'Smoke the mustard oil', text: 'Raw mustard oil is harsh. Heating it to smoking point mellows it into a nutty, sharp flavour.' },
        { title: 'Char, don\'t cook', text: 'A very hot, short grill gives the smoky "tikka" edges. The chicken finishes gently in the sauce, so it stays juicy.' },
        { title: 'Cashews thicken', text: 'Blended with the gravy, the cashews make it silky and rich without needing much cream.' }
      ]
    },

    {
      id: 'eggplant-curry',
      cuisine: 'indian',
      name: 'South Indian eggplant curry',
      color: 'heather',
      servings: 4,
      tags: ['curry', 'vegetarian', 'spicy'],
      intro: 'Roasted eggplant simmered into a thick, strongly spiced curry with mustard seeds and curry leaves.',
      source: { name: 'RecipeTin Eats', url: 'https://www.recipetineats.com/eggplant-curry-south-indian/' },
      ingredients: [
        { id: 'oil-roast', key: 'neutral oil', qty: 2, unit: 'tbsp', name: 'vegetable oil' },
        { key: 'eggplant', qty: 700, unit: 'g', name: 'eggplant', note: '2 medium' },
        { id: 'sp-roast', key: 'salt', qty: 0.5, unit: 'tsp', name: 'salt and pepper', note: 'each' },
        { id: 'oil-curry', key: 'neutral oil', qty: 3, unit: 'tbsp', name: 'vegetable oil' },
        { key: 'black mustard seeds', qty: 0.75, unit: 'tsp' },
        { key: 'curry leaves', qty: 14, unit: '', name: 'fresh curry leaves' },
        { key: 'red onion', qty: 1, unit: '', name: 'red onion', plural: 'red onions', note: 'quartered and thinly sliced' },
        { key: 'passata', qty: 3, unit: 'tbsp' },
        { key: 'garlic', qty: 4, unit: 'clove', note: 'grated' },
        { key: 'ginger', qty: 1, unit: 'tbsp', name: 'fresh ginger', note: 'grated' },
        { key: 'water', qty: 3, unit: 'dl' },
        { key: 'salt', qty: 0.75, unit: 'tsp' },
        { key: 'coconut milk', qty: 3, unit: 'tbsp' },
        { key: 'cardamom', qty: 0.25, unit: 'tsp', name: 'ground cardamom' },
        { key: 'ground cloves', qty: 0.25, unit: 'tsp' },
        { key: 'black pepper', qty: 0.25, unit: 'tsp' },
        { key: 'chilli powder', qty: 0.5, unit: 'tsp', name: 'chilli powder or cayenne' },
        { key: 'ground coriander', qty: 4, unit: 'tsp' },
        { key: 'ground cumin', qty: 4, unit: 'tsp' },
        { key: 'greek yogurt', qty: null, name: 'yogurt, to serve' },
        { key: 'fresh coriander', qty: null, name: 'coriander leaves, to serve' }
      ],
      steps: [
        { id: 'preheat', title: 'Preheat oven', text: '240 °C (220 °C fan). Line a tray with baking paper.', equipment: 'oven', duration: 12, hands: 'none' },
        { id: 'cut', title: 'Cut eggplant', text: 'Cut {eggplant} into 2 cm batons. Toss with {oil-roast} and {sp-roast}.', equipment: 'board', duration: 6, hands: 'full' },
        { id: 'roast', title: 'Roast eggplant', text: 'Spread out and roast 20 min, turn, then 10 min more until caramelised at the edges but still soft.', equipment: 'oven', duration: 30, hands: 'none', after: ['preheat', 'cut'], holds: 30 },
        { id: 'prep', title: 'Curry prep', text: 'Slice {red onion}. Grate {garlic} and {ginger}. Measure out {cardamom}, {ground cloves}, {black pepper}, {chilli powder}, {ground coriander} and {ground cumin}.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'seeds', title: 'Seeds & leaves', text: 'Heat {oil-curry} in a pot over medium heat. {black mustard seeds} for 15 s, then {curry leaves} for 15 s.', equipment: 'pot', duration: 1, hands: 'full', after: ['prep'] },
        { id: 'onion', title: 'Onion', text: 'Onion in, 5 min until golden brown.', equipment: 'pot', duration: 5, hands: 'light', after: ['seeds'] },
        { id: 'paste', title: 'Build the paste', text: '{passata} for 1 min, garlic and ginger for 2 min, then the spices and {salt} for 3 min. Add a splash of water if it starts to catch.', equipment: 'pot', duration: 6, hands: 'full', after: ['onion'] },
        { id: 'simmer', title: 'Simmer', text: 'Stir in {water}, add the eggplant, partly cover and simmer on low 30 min. Stir gently once or twice; add water if it dries out.', equipment: 'pot', duration: 30, hands: 'none', after: ['paste', 'roast'] },
        { id: 'finish', title: 'Finish', text: 'Stir in {coconut milk} and salt to taste. Serve with rice, {greek yogurt} and {fresh coriander}.', equipment: 'pot', duration: 1, hands: 'full', after: ['simmer'] }
      ],
      notes: [
        { title: 'Roast first', text: 'Roasting caramelises the eggplant and stops it turning to mush in the pot. It should half collapse into the sauce.' },
        { title: 'Fry the spices', text: 'Three minutes in oil turns raw powdered spices deep and toasty. Keep stirring so they don\'t burn.' }
      ]
    },

    {
      id: 'beef-rendang',
      name: 'Beef rendang',
      color: 'birch',
      servings: 6,
      tags: ['curry', 'beef', 'slow', 'weekend', 'make-ahead'],
      intro: 'Slow-cooked beef in coconut and spices, reduced until the sauce clings to the meat as a dark paste.',
      source: { name: 'RecipeTin Eats', url: 'https://www.recipetineats.com/beef-rendang/' },
      ingredients: [
        { key: 'dried chillies', qty: 4, unit: '', name: 'dried chillies', note: 'soaked in boiling water' },
        { key: 'onion', qty: 1, unit: '', name: 'small onion', plural: 'small onions' },
        { key: 'garlic', qty: 5, unit: 'clove' },
        { id: 'lemongrass-paste', key: 'lemongrass', qty: 3, unit: '', name: 'lemongrass stalk', plural: 'lemongrass stalks', note: 'white part, sliced' },
        { key: 'galangal', qty: 1.5, unit: 'tbsp', name: 'fresh galangal', note: 'finely chopped' },
        { key: 'ginger', qty: 1.5, unit: 'tbsp', name: 'fresh ginger', note: 'minced' },
        { key: 'turmeric', qty: 1, unit: 'tsp', name: 'ground turmeric' },
        { key: 'ground coriander', qty: 1, unit: 'tsp' },
        { id: 'oil-paste', key: 'neutral oil', qty: 2, unit: 'tbsp' },
        { key: 'beef chuck', qty: 1000, unit: 'g', name: 'chuck steak', note: 'in 4 cm cubes' },
        { id: 'oil-brown', key: 'neutral oil', qty: 1, unit: 'tbsp' },
        { key: 'cinnamon stick', qty: 1, unit: '' },
        { key: 'ground cloves', qty: 0.25, unit: 'tsp' },
        { key: 'star anise', qty: 3, unit: '' },
        { key: 'cardamom', qty: 0.5, unit: 'tsp', name: 'ground cardamom' },
        { id: 'lemongrass-whole', key: 'lemongrass', qty: 1, unit: '', name: 'lemongrass stalk', note: 'bottom half, bruised' },
        { key: 'coconut milk', qty: 1, unit: 'can', note: '400 ml' },
        { key: 'tamarind', qty: 2, unit: 'tsp', name: 'tamarind paste' },
        { key: 'kaffir lime leaves', qty: 4, unit: '', name: 'kaffir lime leaves', note: 'very finely sliced' },
        { key: 'desiccated coconut', qty: 30, unit: 'g' },
        { key: 'brown sugar', qty: 1, unit: 'tbsp', name: 'brown or palm sugar' },
        { key: 'salt', qty: 1.5, unit: 'tsp' }
      ],
      steps: [
        { id: 'soak', title: 'Soak chillies', text: 'Cover {dried chillies} with boiling water.', equipment: 'counter', duration: 15, hands: 'none' },
        { id: 'paste', title: 'Spice paste', text: 'Blitz the chillies, {onion}, {garlic}, {lemongrass-paste}, {galangal}, {ginger}, {turmeric}, {ground coriander} and {oil-paste} in a small food processor until fine.', equipment: 'board', duration: 6, hands: 'full', after: ['soak'] },
        { id: 'cube', title: 'Cube the beef', text: 'Cut {beef chuck} into 4 cm cubes.', equipment: 'board', duration: 6, hands: 'full' },
        { id: 'brown', title: 'Brown the beef', text: 'Heavy pot, high heat, {oil-brown}. Brown the beef in two batches and set aside.', equipment: 'pot', duration: 10, hands: 'full', after: ['cube'] },
        { id: 'fry-paste', title: 'Fry the paste', text: 'Lower to medium-low. Cook the paste 2–3 min until it darkens and dries a little. Mind the chilli fumes.', equipment: 'pot', duration: 3, hands: 'full', after: ['brown', 'paste'] },
        { id: 'combine', title: 'Everything in', text: 'Add the beef, {cinnamon stick}, {ground cloves}, {star anise}, {cardamom}, {lemongrass-whole}, {coconut milk}, {tamarind}, {kaffir lime leaves}, {desiccated coconut}, {brown sugar} and {salt}. Bring to a simmer.', equipment: 'pot', duration: 4, hands: 'full', after: ['fry-paste'] },
        { id: 'simmer', title: 'Simmer, lid on', text: 'Turn right down so it barely bubbles. Lid on, 1 h 15 min.', equipment: 'pot', duration: 75, hands: 'none', after: ['combine'] },
        { id: 'reduce', title: 'Reduce', text: 'Lid off, medium heat, 30–40 min. Stir now and then, then constantly near the end, until the sauce is a paste that coats the beef and the meat falls apart.', equipment: 'pot', duration: 35, hands: 'light', after: ['simmer'], holds: 30 }
      ],
      notes: [
        { title: 'Your changes', text: 'Turmeric and coriander added to the paste. Only a third of the dried chillies: 4 instead of 12. The 1 tsp amounts for turmeric and coriander are my guess, so adjust to taste.' },
        { title: 'Dry, not saucy', text: 'Rendang is meant to be reduced until almost all the liquid is gone and the coconut fat fries the spices onto the beef.' },
        { title: 'Check the beef', text: 'After the covered simmer the beef should be tender but not falling apart. If it already is, take it out while the sauce reduces.' },
        { title: 'Better tomorrow', text: 'Like most braises it tastes even better the day after.' }
      ]
    },

    /* ================================================================ */
    /* Soups, fish & snacks                                               */
    /* ================================================================ */
    {
      id: 'laksa',
      name: 'Laksa',
      color: 'ochre',
      servings: 2,
      tags: ['soup', 'noodles', 'chicken', 'spicy', 'comforting'],
      intro: 'Rich coconut curry noodle soup with shredded chicken, tofu puffs and bean sprouts, and a chilli sauce on the side.',
      source: { name: 'RecipeTin Eats', url: 'https://www.recipetineats.com/laksa-soup/' },
      ingredients: [
        { key: 'chicken stock', qty: 5, unit: 'dl' },
        { id: 'water-stock', key: 'water', qty: 2.5, unit: 'dl' },
        { key: 'chicken drumsticks', qty: 3, unit: '', name: 'chicken drumsticks' },
        { key: 'neutral oil', qty: 1.5, unit: 'tbsp', name: 'oil' },
        { key: 'garlic', qty: 2, unit: 'clove', note: 'minced' },
        { key: 'ginger', qty: 2, unit: 'cm', name: 'fresh ginger', note: 'finely grated' },
        { key: 'lemongrass', qty: 1, unit: '', name: 'lemongrass stalk', note: 'white part grated' },
        { key: 'birds eye chillies', qty: 2, unit: '', name: 'bird\'s eye chillies', note: 'finely chopped' },
        { key: 'laksa paste', qty: 135, unit: 'g', note: 'store-bought' },
        { key: 'coconut milk', qty: 1, unit: 'can', note: '400 ml' },
        { key: 'fish sauce', qty: 2, unit: 'tsp' },
        { key: 'rice vermicelli', qty: 50, unit: 'g', name: 'dried vermicelli noodles' },
        { key: 'hokkien noodles', qty: 100, unit: 'g', note: 'optional' },
        { key: 'bean sprouts', qty: 80, unit: 'g' },
        { key: 'tofu puffs', qty: 80, unit: 'g', note: 'halved' },
        { id: 'cs-sugar', key: 'sugar', qty: 0.5, unit: 'tsp' },
        { id: 'cs-soy', key: 'soy sauce', qty: 1.5, unit: 'tsp' },
        { id: 'cs-garlic', key: 'garlic', qty: 0.5, unit: 'clove' },
        { id: 'cs-paste', key: 'laksa paste', qty: 1.5, unit: 'tsp' },
        { id: 'cs-sriracha', key: 'sriracha', qty: 1, unit: 'tbsp' },
        { id: 'cs-chilli', key: 'chilli paste', qty: 1, unit: 'tbsp', name: 'chilli paste from a jar' },
        { id: 'cs-oil', key: 'neutral oil', qty: 1, unit: 'tbsp' },
        { key: 'fresh coriander', qty: null, name: 'coriander, to serve' },
        { key: 'limes', qty: 1, unit: '', name: 'lime', plural: 'limes', note: 'wedges, to serve' },
        { key: 'crispy shallots', qty: null, name: 'crispy fried shallots, optional' }
      ],
      steps: [
        { id: 'stock', title: 'Chicken stock', text: '{chicken stock}, {water-stock} and {chicken drumsticks} in a saucepan. Bring to a simmer, then medium-high for 25 min until the meat falls off the bone.', equipment: 'saucepan', duration: 25, hands: 'none' },
        { id: 'shred', title: 'Shred the chicken', text: 'Discard skin and bones, shred the meat. Keep the broth.', equipment: 'board', duration: 4, hands: 'full', after: ['stock'] },
        { id: 'sauce', title: 'Chilli sauce', text: 'Mix {cs-sugar}, {cs-soy}, {cs-garlic} minced, {cs-paste}, {cs-sriracha}, {cs-chilli} and {cs-oil}. Leave 20 min.', equipment: 'board', duration: 3, hands: 'full', holds: 120 },
        { id: 'aromatics', title: 'Aromatics', text: 'Heat {neutral oil} in a pot over medium-low. {garlic} and {ginger} 20 s, then {lemongrass} and {birds eye chillies} 1 min.', equipment: 'pot', duration: 2, hands: 'full' },
        { id: 'paste', title: 'Fry the paste', text: 'Add {laksa paste}, turn up to medium and stir 2 min until fragrant.', equipment: 'pot', duration: 2, hands: 'full', after: ['aromatics'] },
        { id: 'broth', title: 'Simmer the broth', text: 'Add the chicken broth, {coconut milk}, {fish sauce} and 2 tsp of the chilli sauce. Lid on, simmer 10 min.', equipment: 'pot', duration: 10, hands: 'none', after: ['paste', 'stock', 'sauce'] },
        { id: 'season', title: 'Season & tofu', text: 'Adjust with lime juice and fish sauce. Add {tofu puffs}, then leave off the heat with the lid on for 5 min.', equipment: 'pot', duration: 5, hands: 'none', after: ['broth'] },
        { id: 'noodles', title: 'Noodles', text: 'Cook {rice vermicelli} and {hokkien noodles} as the packet says.', equipment: 'saucepan', vessel: 'noodles', duration: 5, hands: 'light' },
        { id: 'assemble', title: 'Assemble', text: 'Noodles into bowls, chicken on top, broth over. Top with {bean sprouts}, {fresh coriander}, {crispy shallots} and {limes}. Chilli sauce on the side.', equipment: 'board', duration: 3, hands: 'full', after: ['season', 'noodles', 'shred'] }
      ],
      notes: [
        { title: 'Your paste', text: 'You make the paste from Feasting at Home (feastingathome.com, Malaysian laksa soup). It isn\'t added yet because that site is blocked here. Until then the recipe uses store-bought laksa paste.' },
        { title: 'Fry the paste', text: 'Cooking the paste in oil before the liquid goes in wakes up the spices and takes away the raw taste.' },
        { title: 'Tofu puffs soak it up', text: 'They work like sponges for the broth. Let them sit in it for a few minutes off the heat.' }
      ]
    },

    {
      id: 'jerk-fish',
      cuisine: 'jamaican',
      name: 'Jamaican jerk fish',
      color: 'clay',
      servings: 4,
      tags: ['fish', 'spicy', 'quick', 'weeknight'],
      intro: 'Thin white fish fillets in a homemade jerk spice crust, seared hard for a few minutes.',
      source: { name: 'RecipeTin Eats', url: 'https://www.recipetineats.com/jamaican-jerk-fish/' },
      ingredients: [
        { key: 'garlic powder', qty: 3, unit: 'tsp' },
        { key: 'onion powder', qty: 3, unit: 'tsp' },
        { key: 'salt', qty: 2, unit: 'tsp' },
        { key: 'dried thyme', qty: 3, unit: 'tsp' },
        { key: 'brown sugar', qty: 2.5, unit: 'tsp' },
        { key: 'cayenne', qty: 2.25, unit: 'tsp', name: 'cayenne pepper', note: 'it\'s spicy' },
        { key: 'smoked paprika', qty: 1.5, unit: 'tsp' },
        { key: 'allspice', qty: 1.25, unit: 'tsp', name: 'ground allspice' },
        { key: 'cinnamon', qty: 0.5, unit: 'tsp' },
        { key: 'nutmeg', qty: 0.5, unit: 'tsp', name: 'ground nutmeg' },
        { key: 'white fish', qty: 640, unit: 'g', name: 'thin white fish fillets', note: '4 × 160 g, skinless, boneless, max 1.5 cm thick' },
        { key: 'olive oil', qty: 3, unit: 'tbsp', name: 'extra virgin olive oil' }
      ],
      steps: [
        { id: 'spice', title: 'Jerk spice', text: 'Mix {garlic powder}, {onion powder}, {salt}, {dried thyme}, {brown sugar}, {cayenne}, {smoked paprika}, {allspice}, {cinnamon} and {nutmeg}. Spread on a small tray.', equipment: 'board', duration: 3, hands: 'full' },
        { id: 'coat', title: 'Coat the fish', text: 'Pat {white fish} dry. Press each side into the spice, shake off the excess.', equipment: 'board', duration: 4, hands: 'full', after: ['spice'] },
        { id: 'sear', title: 'Sear', text: 'Half the {olive oil} in a large non-stick pan on high until it wisps smoke. 2 fillets, presentation side down, 2 min until deep bronze; flip for 1 min. Repeat with the rest.', equipment: 'pan', duration: 8, hands: 'full', after: ['coat'] },
        { id: 'rest', title: 'Rest', text: '2 min on a rack so the crust stays crisp.', equipment: 'counter', duration: 2, hands: 'none', after: ['sear'] }
      ],
      notes: [
        { title: 'Smoking hot pan', text: 'The spice crust needs fierce heat to turn bronze before the thin fillet overcooks. Done at about 55 °C inside, or when it flakes.' },
        { title: 'Rest on a rack', text: 'On a plate, steam softens the crust. A rack keeps it crisp.' }
      ]
    },

    {
      id: 'samosas',
      cuisine: 'indian',
      name: 'Samosas',
      color: 'ochre',
      servings: 6,
      yields: '12 samosas',
      tags: ['snack', 'vegetarian', 'frying', 'weekend'],
      intro: 'Flaky ajwain pastry around a spiced potato and pea filling, double-fried until deep golden.',
      source: { name: 'RecipeTin Eats', url: 'https://www.recipetineats.com/samosa-recipe/' },
      ingredients: [
        { key: 'wheat flour', qty: 225, unit: 'g', name: 'plain flour' },
        { key: 'ajwain seeds', qty: 1, unit: 'tsp' },
        { id: 'salt-dough', key: 'salt', qty: 0.5, unit: 'tsp' },
        { key: 'ghee', qty: 4, unit: 'tbsp', note: 'melted and cooled, or oil' },
        { id: 'water-dough', key: 'water', qty: 6, unit: 'tbsp', name: 'cold water' },
        { key: 'potatoes', qty: 500, unit: 'g', name: 'floury potatoes' },
        { id: 'oil-filling', key: 'neutral oil', qty: 2, unit: 'tbsp' },
        { key: 'cumin seeds', qty: 1, unit: 'tsp' },
        { key: 'black mustard seeds', qty: 0.25, unit: 'tsp' },
        { key: 'coriander seeds', qty: 0.5, unit: 'tsp' },
        { key: 'ginger', qty: 1, unit: 'tbsp', name: 'fresh ginger', note: 'finely grated' },
        { key: 'green chillies', qty: 1, unit: 'tbsp', name: 'green chilli', note: 'finely chopped' },
        { key: 'peas', qty: 1.2, unit: 'dl', name: 'frozen peas', note: 'thawed' },
        { key: 'garam masala', qty: 1, unit: 'tsp' },
        { key: 'amchur', qty: 0.25, unit: 'tsp', name: 'amchur (mango powder)' },
        { key: 'asafoetida', qty: 0.5, unit: 'tsp' },
        { key: 'ground cumin', qty: 0.25, unit: 'tsp' },
        { key: 'turmeric', qty: 0.5, unit: 'tsp' },
        { key: 'salt', qty: 1, unit: 'tsp' },
        { key: 'fresh coriander', qty: 2, unit: 'tbsp', name: 'coriander leaves', note: 'finely chopped' },
        { id: 'oil-fry', key: 'neutral oil', qty: 1, unit: 'l', name: 'oil for frying' }
      ],
      steps: [
        { id: 'boil', title: 'Boil potatoes', text: 'Peel and halve {potatoes}. Start in cold water, then boil about 10 min until very soft.', equipment: 'pot', duration: 15, hands: 'none' },
        { id: 'dough', title: 'Make the pastry', text: 'Mix {wheat flour}, {salt-dough} and {ajwain seeds}. Rub in {ghee} with your fingertips until it looks like breadcrumbs. Add {water-dough} and bring together into a soft ball.', equipment: 'board', duration: 6, hands: 'full' },
        { id: 'dough-rest', title: 'Rest pastry', text: 'Cover and rest 30 min.', equipment: 'counter', duration: 30, hands: 'none', after: ['dough'], holds: 60 },
        { id: 'mash', title: 'Mash roughly', text: 'Mash with a fork, leaving some chunks.', equipment: 'board', duration: 2, hands: 'full', after: ['boil'] },
        { id: 'spice', title: 'Spice the filling', text: 'Medium heat, {oil-filling}. {cumin seeds}, {black mustard seeds} and {coriander seeds} 30 s. {ginger}, {green chillies} and {peas} 1 min. {garam masala}, {amchur}, {asafoetida}, {ground cumin}, {turmeric} and {salt} 30 s. Potato in, stir 1 min. Off the heat, stir in {fresh coriander}.', equipment: 'pan', duration: 4, hands: 'full', after: ['mash'] },
        { id: 'cool', title: 'Cool the filling', text: 'Spread on a plate and cool completely.', equipment: 'counter', duration: 20, hands: 'none', after: ['spice'], holds: 120 },
        { id: 'shape', title: 'Shape 12 samosas', text: 'Cut the pastry into 6 balls. Roll each between baking paper to 2 mm (about 16 cm), halve, fold each half into a cone and seal with water. Fill with about 2 tbsp filling, seal the top, pinch the corner.', equipment: 'board', duration: 30, hands: 'full', after: ['dough-rest', 'cool'] },
        { id: 'heat', title: 'Heat the oil', text: '5 cm of {oil-fry} in a deep pot to 160 °C.', equipment: 'pot', vessel: 'fry', duration: 10, hands: 'none' },
        { id: 'fry1', title: 'First fry', text: '3–4 at a time for 3 min at 160 °C, moving them around. Drain.', equipment: 'pot', vessel: 'fry', duration: 12, hands: 'full', after: ['shape', 'heat'] },
        { id: 'fry2', title: 'Second fry', text: 'Oil up to 190 °C. 3–4 at a time for 1½–2 min until deep golden. Drain and serve hot.', equipment: 'pot', vessel: 'fry', duration: 9, hands: 'full', after: ['fry1'] }
      ],
      notes: [
        { title: 'Rub in the ghee', text: 'Coating the flour in fat before the water goes in is what makes the pastry flaky instead of bready.' },
        { title: 'No flour on the bench', text: 'Roll between baking paper. Extra flour dries the pastry out.' },
        { title: 'Fry twice', text: 'The low first fry cooks the pastry through without colour; the hot second fry blisters and crisps it.' },
        { title: 'Cold filling', text: 'Warm filling steams and softens the pastry. Let it cool completely first.' }
      ]
    },

    /* ================================================================ */
    /* Salads                                                             */
    /* ================================================================ */
    {
      id: 'zucchini-bean-salad',
      name: 'Zucchini & butter bean salad',
      color: 'sage',
      servings: 6,
      tags: ['salad', 'fresh', 'vegetarian', 'quick', 'for a crowd'],
      intro: 'Grilled zucchini ribbons and butter beans in a blended mint, lemon and mustard dressing.',
      source: { name: 'Andy Cooks', url: 'https://www.andy-cooks.com/blogs/recipes/zucchini-and-butter-bean-salad' },
      ingredients: [
        { key: 'zucchini', qty: 3, unit: '', name: 'zucchini', plural: 'zucchinis', note: 'thinly sliced lengthways' },
        { key: 'butter beans', qty: 600, unit: 'g', name: 'cooked butter beans' },
        { key: 'fresh mint', qty: 1, unit: 'bunch', name: 'mint' },
        { key: 'lemon', qty: 2, unit: '', name: 'lemon', plural: 'lemons', note: 'juice' },
        { key: 'wholegrain mustard', qty: 1, unit: 'tbsp', name: 'seeded mustard' },
        { key: 'salt', qty: 1, unit: 'tsp' },
        { key: 'olive oil', qty: 4, unit: 'tbsp', note: 'plus a little for grilling' }
      ],
      steps: [
        { id: 'slice', title: 'Slice zucchini', text: 'Slice {zucchini} thinly lengthways, coat lightly in oil and salt.', equipment: 'board', duration: 4, hands: 'full' },
        { id: 'grill', title: 'Grill zucchini', text: 'Grill pan, medium-high, 1–2 min per side, in batches.', equipment: 'pan', duration: 10, hands: 'light', after: ['slice'] },
        { id: 'cool', title: 'Cool', text: 'Let the zucchini cool.', equipment: 'counter', duration: 10, hands: 'none', after: ['grill'] },
        { id: 'dressing', title: 'Blend dressing', text: 'Blend {fresh mint}, {wholegrain mustard}, {salt}, juice of {lemon} and {olive oil} until smooth.', equipment: 'board', duration: 3, hands: 'full', holds: 120 },
        { id: 'toss', title: 'Dress & toss', text: 'Dress {butter beans}, then toss through the zucchini.', equipment: 'board', duration: 2, hands: 'full', after: ['cool', 'dressing'], holds: 30 }
      ],
      notes: [
        { title: 'Blend the mint', text: 'Blending the whole bunch into the dressing gives a bright green sauce that coats every bean.' }
      ]
    },

    {
      id: 'smacked-cucumber',
      name: 'Smacked cucumber salad',
      color: 'sage',
      servings: 4,
      tags: ['salad', 'fresh', 'vegetarian', 'quick', 'spicy'],
      intro: 'Pai huang gua: cucumber cracked with a knife, salted, then dressed with black vinegar, garlic and sesame.',
      source: { name: 'Andy Cooks', url: 'https://www.andy-cooks.com/blogs/recipes/smacked-cucumber-salad-pai-huang-gua' },
      ingredients: [
        { key: 'cucumber', qty: 1, unit: '', name: 'large cucumber', plural: 'large cucumbers' },
        { key: 'salt', qty: 1, unit: 'tsp' },
        { key: 'sesame seeds', qty: 1, unit: 'tbsp', name: 'toasted sesame seeds' },
        { key: 'sugar', qty: 0.5, unit: 'tsp' },
        { key: 'black vinegar', qty: 0.5, unit: 'tbsp', name: 'black vinegar (or balsamic)' },
        { key: 'garlic', qty: 1, unit: 'clove', note: 'finely grated' },
        { key: 'chilli crisp', qty: null, name: 'chilli crisp, to serve' }
      ],
      steps: [
        { id: 'smack', title: 'Smack & cut', text: 'Hit {cucumber} 5–6 times with the flat of a big knife so it cracks open but doesn\'t turn to mush. Cut into 10–12 pieces on the angle.', equipment: 'board', duration: 3, hands: 'full' },
        { id: 'salt', title: 'Salt', text: 'Toss with {salt} and leave 10 min. Pour off the liquid.', equipment: 'counter', duration: 10, hands: 'none', after: ['smack'] },
        { id: 'dress', title: 'Dress & serve', text: 'Mix in {sugar}, {sesame seeds}, {black vinegar} and {garlic}. Top with {chilli crisp}. Serve straight away.', equipment: 'board', duration: 2, hands: 'full', after: ['salt'], holds: 10 }
      ],
      notes: [
        { title: 'Why smack it', text: 'Cracking instead of slicing gives rough, broken surfaces that hold far more dressing.' },
        { title: 'Salt draws water', text: 'Ten minutes of salt pulls water out, so the dressing isn\'t diluted and the cucumber stays crunchy.' }
      ]
    },
    /* ================================================================ */
    /* Batch 2                                                            */
    /* ================================================================ */
    {
      id: 'fennel-sausage-pasta',
      cuisine: 'italian',
      name: 'Fennel sausage pasta with rosemary',
      color: 'birch',
      servings: 4,
      tags: ['pasta', 'pork', 'weekend', 'comforting'],
      intro: 'Pasta alla norcina: fresh garganelli in a creamy sauce of fennel sausage, sliced fennel, chilli and fresh rosemary.',
      source: { name: 'Angela Hartnett · BBC Food', url: 'https://www.bbc.co.uk/food/recipes/pasta_angela_hartnett_86921' },
      ingredients: [
        { key: 'eggs', qty: 9, unit: '', name: 'egg yolk', plural: 'medium egg yolks' },
        { key: 'tipo 00 flour', qty: 300, unit: 'g', name: '00 flour' },
        { key: 'semolina flour', qty: null, name: 'semolina flour, for dusting' },
        { key: 'olive oil', qty: 2, unit: 'tbsp' },
        { key: 'onion', qty: 1, unit: '', name: 'white onion', plural: 'white onions', note: 'finely chopped' },
        { key: 'garlic', qty: 2, unit: 'clove', note: 'chopped' },
        { key: 'fennel', qty: [0.5, 1], unit: '', name: 'fennel bulb', note: 'cored and finely sliced' },
        { key: 'fennel sausages', qty: 4, unit: '', name: 'Italian fennel sausages', note: 'meat squeezed from the skins' },
        { key: 'chili flakes', qty: [0.5, 1], unit: 'tsp', name: 'dried chilli flakes' },
        { key: 'fennel seeds', qty: [0.5, 1], unit: 'tsp' },
        { key: 'fresh rosemary', qty: 2, unit: '', name: 'sprigs fresh rosemary', note: 'leaves chopped' },
        { key: 'white wine', qty: [1, 1.5], unit: 'dl' },
        { key: 'cream', qty: 1.5, unit: 'dl', name: 'double cream' },
        { key: 'parmesan', qty: 50, unit: 'g', note: 'grated, plus extra to serve' },
        { key: 'salt', qty: null, name: 'salt and black pepper' }
      ],
      steps: [
        { id: 'dough', title: 'Pasta dough', text: 'Blitz {eggs} and {tipo 00 flour} in a food processor until it comes together. Wrap.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'chill', title: 'Rest the dough', text: 'In the fridge for at least an hour.', equipment: 'counter', duration: 60, hands: 'none', after: ['dough'], holds: 240 },
        { id: 'roll', title: 'Roll & shape garganelli', text: 'Roll through a pasta machine to setting 5, dusting with {semolina flour}. Cut 4–5 cm squares, lay each as a diamond on a gnocchi board and roll it around a wooden spoon handle into a ridged tube. Lay on a semolina-dusted tray.', equipment: 'board', duration: 30, hands: 'full', after: ['chill'] },
        { id: 'dry', title: 'Rest the pasta', text: '30 min to 1 hour before cooking.', equipment: 'counter', duration: 30, hands: 'none', after: ['roll'], holds: 30 },
        { id: 'prep', title: 'Sauce prep', text: 'Chop {onion}, {garlic} and {fresh rosemary}. Slice {fennel}. Squeeze {fennel sausages} from their skins. Grate {parmesan}.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'soften', title: 'Soften the veg', text: 'Sauté pan, medium, {olive oil}. Onion, garlic and fennel 5 min until soft.', equipment: 'pan', duration: 5, hands: 'light', after: ['prep'] },
        { id: 'sausage', title: 'Brown the sausage', text: 'Add the sausage meat and cook until golden. Add {chili flakes}, {fennel seeds} and rosemary for 2 min.', equipment: 'pan', duration: 8, hands: 'full', after: ['soften'] },
        { id: 'sauce', title: 'Wine & cream', text: 'Pour in {white wine} and reduce by half. Add {cream} for 1–2 min, then the parmesan. Season with {salt}.', equipment: 'pan', duration: 6, hands: 'light', after: ['sausage'], holds: 15 },
        { id: 'boil', title: 'Boil water', text: 'Large pan of salted water on to boil.', equipment: 'pot', duration: 10, hands: 'none' },
        { id: 'cook', title: 'Cook pasta', text: 'Fresh garganelli need only 2–3 min.', equipment: 'pot', duration: 3, hands: 'light', after: ['boil', 'dry'] },
        { id: 'toss', title: 'Toss & serve', text: 'A splash of pasta water into the sauce, then the pasta. Stir until coated. Serve in warm bowls with extra parmesan.', equipment: 'pan', duration: 2, hands: 'full', after: ['sauce', 'cook'] }
      ],
      notes: [
        { title: 'Yolks only', text: 'A yolk-rich dough is silky and golden and holds the garganelli ridges well.' },
        { title: 'Ridges hold sauce', text: 'Rolling the squares over a gnocchi board gives the tubes ridges that catch the creamy sausage sauce.' },
        { title: 'Short on time', text: 'Dried penne or garganelli work too. Cook them by the packet and skip the dough steps.' }
      ]
    },

    {
      id: 'mapo-tofu',
      name: 'Mapo tofu',
      color: 'clay',
      servings: 2,
      tags: ['tofu', 'pork', 'spicy', 'quick', 'weeknight'],
      intro: 'Sichuan classic: soft tofu in a fiery, numbing doubanjiang sauce with minced pork and toasted Sichuan pepper.',
      source: { name: 'Omnivore\'s Cookbook', url: 'https://omnivorescookbook.com/authentic-mapo-tofu/' },
      ingredients: [
        { key: 'pork mince', qty: 115, unit: 'g', name: 'minced pork', note: 'or beef or chicken' },
        { key: 'shaoxing wine', qty: 2, unit: 'tsp' },
        { key: 'soy sauce', qty: 1, unit: 'tsp', name: 'light soy sauce' },
        { key: 'ginger', qty: 0.5, unit: 'tsp', name: 'minced ginger' },
        { key: 'cornflour', qty: 1, unit: 'tsp', name: 'cornflour (cornstarch)' },
        { key: 'sichuan peppercorns', qty: 2, unit: 'tsp' },
        { key: 'neutral oil', qty: 1, unit: 'tbsp', name: 'peanut or vegetable oil' },
        { key: 'doubanjiang', qty: 3, unit: 'tbsp', note: '2 for less salt and heat' },
        { key: 'spring onions', qty: 2, unit: '', name: 'spring onion', plural: 'spring onions', note: 'sliced' },
        { key: 'tofu', qty: 1, unit: '', name: 'block firm or medium-firm tofu', plural: 'blocks firm tofu', note: '1.5 cm cubes' },
        { key: 'chicken stock', qty: 2.4, unit: 'dl', name: 'low-sodium chicken stock', note: 'or water' },
        { key: 'chili oil', qty: 2, unit: 'tsp', name: 'chilli oil' },
        { key: 'five-spice', qty: 0.25, unit: 'tsp', name: 'five-spice powder' },
        { key: 'sugar', qty: 1, unit: 'tsp' }
      ],
      steps: [
        { id: 'mix', title: 'Season the pork', text: 'Mix {pork mince} with {shaoxing wine}, {soy sauce} and {ginger}. Stir {cornflour} into 1 tbsp water and set aside.', equipment: 'board', duration: 4, hands: 'full' },
        { id: 'prep', title: 'Cut tofu & onion', text: 'Cut {tofu} into 1.5 cm cubes. Slice {spring onions}.', equipment: 'board', duration: 4, hands: 'full' },
        { id: 'pepper', title: 'Toast the peppercorns', text: 'Large non-stick pan, medium-high: {neutral oil} and {sichuan peppercorns} until the peppercorns are dark and crisp. Lift them out onto paper towel and keep the oil.', equipment: 'pan', duration: 3, hands: 'full' },
        { id: 'pork', title: 'Pork & doubanjiang', text: 'Medium heat: pork and {doubanjiang}, breaking the meat into small bits until cooked and coated. Spring onion in for 1 min.', equipment: 'pan', duration: 5, hands: 'full', after: ['pepper', 'mix', 'prep'] },
        { id: 'simmer', title: 'Simmer the tofu', text: 'Spread the tofu on top. Add {chili oil}, {five-spice} and {sugar}, pour in {chicken stock} and bring to a simmer. Cover and simmer on medium-low 8–10 min until the sauce has halved. Taste; salt if needed, a little more sugar if too hot.', equipment: 'pan', duration: 10, hands: 'none', after: ['pork'] },
        { id: 'grind', title: 'Grind the pepper', text: 'Grind the toasted peppercorns in a mortar.', equipment: 'board', duration: 2, hands: 'full', after: ['pepper'], holds: 60 },
        { id: 'thicken', title: 'Thicken & serve', text: 'Stir the cornflour mix again and swirl it in. Simmer until glossy. Top with spring onion and a pinch of ground Sichuan pepper. Serve with rice.', equipment: 'pan', duration: 2, hands: 'full', after: ['simmer', 'grind'] }
      ],
      notes: [
        { title: 'Pepper twice', text: 'Frying the peppercorns flavours the oil; grinding the fried ones over the top brings the fresh numbing tingle.' },
        { title: 'Don\'t stir the tofu', text: 'Let it simmer on top of the sauce and fold gently at the end so the cubes stay whole.' }
      ]
    },

    {
      id: 'bolognese',
      cuisine: 'italian',
      name: 'Bolognese',
      color: 'clay',
      servings: 8,
      tags: ['pasta', 'beef', 'for a crowd', 'make-ahead', 'comforting'],
      intro: 'A big pot of slow ragù with milk, red wine, herbs and a single star anise, simmered until deep and rich.',
      source: { name: 'Hannah Grant · TV 2', url: 'https://livsstil.tv2.dk/mad/opskrift/hannahs-bolognese' },
      ingredients: [
        { key: 'beef mince', qty: 400, unit: 'g', name: 'minced beef' },
        { key: 'carrots', qty: 4, unit: '', name: 'carrot', plural: 'carrots' },
        { key: 'onion', qty: 2, unit: '', name: 'onion', plural: 'onions' },
        { key: 'celery', qty: 3, unit: '', name: 'celery stalks' },
        { key: 'garlic', qty: 3, unit: 'clove' },
        { key: 'olive oil', qty: 3, unit: 'tbsp' },
        { key: 'dried basil', qty: 1, unit: 'tbsp' },
        { key: 'dried oregano', qty: 2, unit: 'tsp' },
        { key: 'dried thyme', qty: 1, unit: 'tsp' },
        { key: 'bay leaves', qty: 4, unit: '', name: 'bay leaves' },
        { key: 'fresh rosemary', qty: 2, unit: '', name: 'sprigs rosemary' },
        { key: 'tomato paste', qty: 80, unit: 'g' },
        { key: 'milk', qty: 2.5, unit: 'dl', name: 'whole milk' },
        { key: 'red wine', qty: 3, unit: 'dl' },
        { key: 'balsamic vinegar', qty: [1, 2], unit: 'tbsp', name: 'balsamic' },
        { key: 'canned tomatoes', qty: 2, unit: 'can', name: 'chopped tomatoes' },
        { key: 'stock', qty: 4, unit: 'dl', name: 'stock or broth' },
        { key: 'star anise', qty: 1, unit: '' },
        { key: 'sugar', qty: 1, unit: 'tsp', name: 'sugar or honey' },
        { key: 'salt', qty: null, name: 'salt and pepper' },
        { key: 'pasta', qty: 500, unit: 'g', name: 'pasta of your choice' }
      ],
      steps: [
        { id: 'brown', title: 'Brown the beef', text: 'Brown {beef mince} well in a large pot with a little oil. Season with salt and pepper.', equipment: 'pot', duration: 8, hands: 'full' },
        { id: 'veg', title: 'Chop the veg', text: 'Peel {carrots}, {onion} and {garlic}; clean {celery}. Blitz to fine bits in a food processor, or grate the carrot and chop the rest finely.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'saute', title: 'Soften with herbs', text: 'Add {olive oil} to the pot and cook the vegetables with {dried basil}, {dried oregano} and {dried thyme} over medium heat until soft.', equipment: 'pot', duration: 10, hands: 'light', after: ['brown', 'veg'] },
        { id: 'paste', title: 'Toast tomato paste', text: 'Stir in {tomato paste} and let it toast.', equipment: 'pot', duration: 2, hands: 'full', after: ['saute'] },
        { id: 'milk', title: 'Reduce the milk', text: 'Medium-high. Pour in {milk} and cook it away.', equipment: 'pot', duration: 8, hands: 'light', after: ['paste'] },
        { id: 'wine', title: 'Reduce wine', text: 'Add {red wine} and {balsamic vinegar}; reduce to a third.', equipment: 'pot', duration: 10, hands: 'light', after: ['milk'] },
        { id: 'simmer', title: 'Simmer', text: 'Add {canned tomatoes}, {stock}, {star anise}, {bay leaves} and {fresh rosemary}. Bring to the boil, stirring, then simmer with the lid ajar for at least 15–20 min, longer if you have time. Season with {sugar}, salt and pepper.', equipment: 'pot', duration: 40, hands: 'none', after: ['wine'], holds: 60 },
        { id: 'boil', title: 'Boil water', text: 'Big pot of salted water on to boil.', equipment: 'pot', vessel: 'pasta', duration: 10, hands: 'none' },
        { id: 'pasta', title: 'Cook pasta', text: 'Cook {pasta} as the packet says and serve with the sauce.', equipment: 'pot', vessel: 'pasta', duration: 10, hands: 'light', after: ['boil'] },
        { id: 'serve', title: 'Serve', text: 'Fish out the bay leaves, rosemary and star anise. Serve over the pasta.', equipment: 'board', duration: 2, hands: 'full', after: ['simmer', 'pasta'] }
      ],
      notes: [
        { title: 'Milk first', text: 'Cooking the milk into the meat makes it tender and rounds out the acidity of the wine and tomatoes.' },
        { title: 'Star anise', text: 'One pod adds depth without tasting of liquorice. Take it out before serving.' },
        { title: 'Longer is better', text: 'The minimum is 15–20 min, but an hour or more on a low simmer makes it richer. It freezes well.' }
      ]
    },

    {
      id: 'puttanesca',
      cuisine: 'italian',
      name: 'Spaghetti alla puttanesca',
      color: 'fjord',
      servings: 4,
      tags: ['pasta', 'quick', 'weeknight', 'spicy'],
      intro: 'Olives, capers, anchovies, garlic and chilli simmered into tomatoes, finished with lemon zest and parsley.',
      source: { name: 'DR Mad', url: 'https://www.dr.dk/mad/opskrift/spaghetti-alla-putanesca' },
      ingredients: [
        { key: 'black olives', qty: 1, unit: 'jar', name: 'black olives, pitted' },
        { key: 'capers', qty: 1, unit: 'jar' },
        { key: 'anchovies', qty: 1, unit: 'jar', name: 'anchovy fillets' },
        { key: 'garlic', qty: 3, unit: 'clove' },
        { key: 'peperoncino', qty: [1, 2], unit: '', name: 'dried peperoncino' },
        { key: 'canned tomatoes', qty: 1, unit: 'can', name: 'peeled tomatoes' },
        { key: 'lemon', qty: 1, unit: 'tbsp', name: 'grated lemon zest' },
        { key: 'flat-leaf parsley', qty: 1, unit: 'handful', name: 'parsley' },
        { key: 'olive oil', qty: null, name: 'a little olive oil' },
        { key: 'spaghetti', qty: 500, unit: 'g' },
        { key: 'brown sugar', qty: null, name: 'a pinch of cane sugar' },
        { key: 'parmesan', qty: null, name: 'freshly grated parmesan, optional' }
      ],
      steps: [
        { id: 'chop', title: 'Chop finely', text: 'Chop {black olives}, {capers}, {anchovies} and {garlic} very finely, each on its own.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'fry', title: 'Garlic & chilli', text: 'Warm {olive oil} in a sauté pan. Gently fry the garlic and {peperoncino}. Don\'t let the garlic brown.', equipment: 'pan', duration: 2, hands: 'full', after: ['chop'] },
        { id: 'salty', title: 'Olives, capers, anchovies', text: 'Add the olives, capers and anchovies and fry a little, stirring. Add {canned tomatoes} and turn the heat down.', equipment: 'pan', duration: 3, hands: 'full', after: ['fry'] },
        { id: 'simmer', title: 'Simmer', text: 'Simmer gently 15–20 min.', equipment: 'pan', duration: 18, hands: 'none', after: ['salty'] },
        { id: 'boil', title: 'Boil water', text: 'Plenty of lightly salted water on to boil.', equipment: 'pot', duration: 10, hands: 'none' },
        { id: 'pasta', title: 'Cook spaghetti', text: 'Cook {spaghetti}. Keep a cup of pasta water.', equipment: 'pot', duration: 10, hands: 'light', after: ['boil'] },
        { id: 'finish', title: 'Finish & toss', text: 'Season the sauce with salt, pepper and {brown sugar}. Stir in chopped {flat-leaf parsley} and {lemon}, toss with the spaghetti, loosening with pasta water. {parmesan} if you like.', equipment: 'pan', duration: 2, hands: 'full', after: ['simmer', 'pasta'] }
      ],
      notes: [
        { title: 'Your changes', text: 'One jar each of olives, capers and anchovies per batch. DR uses 200 g olives, 2 tbsp capers and 4–5 anchovies.' },
        { title: 'Chop very fine', text: 'Finely chopped, the salty things melt into the sauce instead of sitting in chunks.' },
        { title: 'A pinch of sugar', text: 'Balances canned tomatoes that lack sweetness against all that salt.' }
      ]
    },

    {
      id: 'pizza-dough',
      cuisine: 'italian',
      name: 'Pizza dough',
      color: 'ochre',
      servings: 3,
      yields: '3 pizzas',
      tags: ['bread', 'pizza', 'baking', 'weekend'],
      intro: 'Gorm\'s go-to dough with tipo 00 and semolina. Knead hard, then leave it alone so it rolls out thin.',
      source: { name: 'Gorm Wisweh · DR', url: 'https://www.dr.dk/mad/artikel/gorms-pizzadej-en-fantastisk-god-og-nem-grunddej' },
      ingredients: [
        { key: 'water', qty: 2, unit: 'dl', name: 'cold water' },
        { key: 'fresh yeast', qty: 10, unit: 'g', note: 'or sourdough starter' },
        { key: 'sugar', qty: 1, unit: 'tsp' },
        { key: 'tipo 00 flour', qty: 200, unit: 'g', name: 'flour, ideally tipo 00' },
        { key: 'semolina flour', qty: 100, unit: 'g', name: 'semolina (coarse durum)' },
        { key: 'olive oil', qty: 1, unit: 'tbsp' },
        { key: 'salt', qty: 1, unit: 'tsp' }
      ],
      steps: [
        { id: 'start', title: 'Start the dough', text: 'Dissolve {fresh yeast} and {sugar} in {water}. Stir in half the {tipo 00 flour} and the {semolina flour} until smooth.', equipment: 'board', duration: 3, hands: 'full' },
        { id: 'knead', title: 'Knead', text: 'Add {salt} and {olive oil}, then the rest of the flour in two goes (more 00 if it is wet). Knead hard for 10–15 min until smooth, elastic and shiny when you cut into it.', equipment: 'board', duration: 14, hands: 'full', after: ['start'] },
        { id: 'rise', title: 'Rise in the fridge', text: 'About an hour, or until doubled. Best made the day before.', equipment: 'counter', duration: 60, hands: 'none', after: ['knead'], holds: 1200 },
        { id: 'balls', title: 'Shape balls', text: 'Cut into 160 g pieces. Fold each in towards one point until the surface is smooth and taut; it should spring back when pressed.', equipment: 'board', duration: 5, hands: 'full', after: ['rise'] },
        { id: 'rest', title: 'Rest the balls', text: '30 min to 1 hour on a tray. Don\'t knead again before rolling out.', equipment: 'counter', duration: 45, hands: 'none', after: ['balls'], holds: 30 }
      ],
      notes: [
        { title: 'Don\'t knead twice', text: 'Kneading the balls again just before rolling tightens the gluten and the dough keeps shrinking back. Let it relax.' },
        { title: 'Fresh mozzarella', text: 'Use fresh mozzarella, even the cheap supermarket kind, not pre-grated pizza cheese.' },
        { title: 'Less is more', text: 'Spread toppings side by side rather than piled up, so everything bakes through.' }
      ]
    },

    {
      id: 'pulled-pork',
      name: 'Pulled pork',
      color: 'birch',
      servings: 6,
      tags: ['pork', 'slow', 'weekend', 'for a crowd', 'bbq'],
      intro: 'Pork neck rubbed the day before and cooked low at 110 °C for 10–12 hours, until it pulls apart.',
      source: { name: 'Gastromand', url: 'https://gastromand.dk/pulled-pork-burger/' },
      ingredients: [
        { key: 'pork neck', qty: 2, unit: 'kg', name: 'pork neck fillet' },
        { key: 'salt', qty: 2, unit: 'tbsp' },
        { key: 'brown sugar', qty: 3, unit: 'tbsp', name: 'cane sugar' },
        { key: 'paprika', qty: 3, unit: 'tbsp', name: 'sweet paprika' },
        { key: 'bbq seasoning', qty: 2, unit: 'tbsp', name: 'barbecue seasoning' },
        { key: 'cayenne', qty: 1, unit: 'tbsp', name: 'cayenne pepper' },
        { key: 'chilli powder', qty: 1, unit: 'tbsp', name: 'dried chilli powder' },
        { key: 'ground cumin', qty: 1, unit: 'tbsp' },
        { key: 'apple juice', qty: null, name: 'a little apple juice' },
        { key: 'wood chips', qty: null, name: 'wood chips for smoke, if grilling' }
      ],
      steps: [
        { id: 'rub', title: 'Rub & wrap', text: 'Mix {salt}, {brown sugar}, {paprika}, {bbq seasoning}, {cayenne}, {chilli powder} and {ground cumin}. Rub it all over {pork neck}, keeping some back for serving. Wrap in cling film.', equipment: 'board', duration: 10, hands: 'full' },
        { id: 'fridge', title: 'Overnight in the fridge', text: 'Until the next day.', equipment: 'counter', duration: 720, hands: 'none', after: ['rub'], holds: 720 },
        { id: 'cook', title: 'Low and slow', text: '110 °C in the oven, or a kettle grill held at 110 °C with a little smoke at the start. 10–12 hours, until the core reaches 93 °C. If dinner is hours away, take it out at 90 °C and wrap in foil.', equipment: 'oven', duration: 660, hands: 'none', after: ['fridge'], holds: 120 },
        { id: 'pull', title: 'Pull', text: 'Pull the meat apart with two forks. Pour over a little {apple juice} and dust with the saved rub.', equipment: 'board', duration: 10, hands: 'full', after: ['cook'] }
      ],
      notes: [
        { title: 'Low heat does the work', text: 'Hours at 110 °C melt the fat and break down the sinew so only tender meat is left.' },
        { title: '93 °C to pull', text: 'At 93 °C in the core the meat falls apart. Take it out earlier only if it has to wait.' },
        { title: 'Smoke early', text: 'Raw meat takes up smoke best, so add wood chips at the start if grilling.' }
      ]
    },

    {
      id: 'liquorice-cake',
      batch: true,
      name: 'Liquorice cake with white chocolate & rhubarb',
      color: 'heather',
      servings: 8,
      tags: ['dessert', 'sweet', 'baking', 'make-ahead'],
      intro: 'Dense liquorice and white chocolate cake, served in pieces with whipped lemony white chocolate cream and vanilla-pickled rhubarb.',
      source: { name: 'TV 2', url: 'https://livsstil.tv2.dk/mad/opskrift/lakridskage-med-hvid-chokolade-og-rabarber' },
      ingredients: [
        { key: 'butter', qty: 100, unit: 'g' },
        { id: 'choc-cake', key: 'white chocolate', qty: 175, unit: 'g', note: '100 g melted, 75 g chopped' },
        { id: 'sugar-cake', key: 'sugar', qty: 100, unit: 'g' },
        { key: 'eggs', qty: 2, unit: '', name: 'egg', plural: 'eggs (M)' },
        { key: 'liquorice powder', qty: 1, unit: 'tbsp', name: 'raw liquorice powder' },
        { key: 'almonds', qty: 70, unit: 'g', note: 'blended fine' },
        { key: 'liquorice syrup', qty: 2, unit: 'tbsp', name: 'sweet liquorice syrup' },
        { id: 'choc-mousse', key: 'white chocolate', qty: 80, unit: 'g' },
        { key: 'cream', qty: 2.5, unit: 'dl' },
        { id: 'lemon-zest', key: 'lemon', qty: 0.5, unit: '', name: 'organic lemon', note: 'zest' },
        { key: 'rhubarb', qty: 5, unit: '', name: 'rhubarb stalks' },
        { key: 'vanilla pod', qty: 1, unit: '' },
        { id: 'sugar-rhubarb', key: 'sugar', qty: 85, unit: 'g' },
        { key: 'water', qty: 2, unit: 'dl' },
        { id: 'lemon-juice', key: 'lemon', qty: 0.5, unit: '', note: 'juice' },
        { key: 'wood sorrel', qty: null, name: 'wood sorrel, to serve' }
      ],
      steps: [
        { id: 'rhubarb', title: 'Pickle the rhubarb', text: 'Cut {rhubarb} into bites and pack into a clean jar. Scrape {vanilla pod} and rub the seeds into a little of the {sugar-rhubarb}. Boil the pod, vanilla sugar, rest of the sugar, {water} and {lemon-juice} until the sugar dissolves. Pour over the rhubarb and lid.', equipment: 'saucepan', duration: 10, hands: 'full' },
        { id: 'rhubarb-wait', title: 'Rhubarb steeps', text: 'Best after a day, or a couple.', equipment: 'counter', duration: 720, hands: 'none', after: ['rhubarb'], holds: 2880 },
        { id: 'mousse', title: 'White chocolate cream', text: 'Chop {choc-mousse}. Heat {cream} to just below boiling and pour over in two goes, stirring until smooth. Stir in {lemon-zest} finely grated. Cover.', equipment: 'saucepan', vessel: 'cream', duration: 6, hands: 'full' },
        { id: 'mousse-chill', title: 'Chill the cream', text: 'Overnight in the fridge.', equipment: 'counter', duration: 480, hands: 'none', after: ['mousse'], holds: 1440 },
        { id: 'preheat', title: 'Preheat oven', text: '175 °C. Line a 23 cm springform with baking paper.', equipment: 'oven', duration: 15, hands: 'none' },
        { id: 'melt', title: 'Melt butter & chocolate', text: 'Melt {butter} and 100 g of the {choc-cake} over a water bath. Let it cool a little.', equipment: 'saucepan', vessel: 'melt', duration: 6, hands: 'light' },
        { id: 'batter', title: 'Make the batter', text: 'Whisk {sugar-cake}, {eggs} and {liquorice powder} light and airy. Stir in the chocolate mix, then {almonds}. Chop the remaining chocolate and fold in. Pour into the tin and drizzle {liquorice syrup} over the top in a thin stream.', equipment: 'board', duration: 10, hands: 'full', after: ['melt'] },
        { id: 'bake', title: 'Bake', text: 'About 40 min at 175 °C.', equipment: 'oven', duration: 40, hands: 'none', after: ['batter', 'preheat'] },
        { id: 'cake-chill', title: 'Chill the cake', text: 'In the fridge overnight.', equipment: 'counter', duration: 480, hands: 'none', after: ['bake'], holds: 1440 },
        { id: 'serve', title: 'Assemble', text: 'Cut the cake into small pieces into glasses. Whip the cold chocolate cream stiff and pipe on top. Serve with the rhubarb and {wood sorrel}.', equipment: 'board', duration: 10, hands: 'full', after: ['cake-chill', 'mousse-chill', 'rhubarb-wait'] }
      ],
      notes: [
        { title: 'Start the day before', text: 'Cake, cream and rhubarb all need a night in the fridge, so everything is made a day ahead and only assembled on the day.' },
        { title: 'Cream sets, then whips', text: 'White chocolate stirred into hot cream sets overnight, then whips up like a mousse.' }
      ]
    },

    {
      id: 'liquorice-cookies',
      batch: true,
      name: 'Liquorice cookies',
      color: 'heather',
      servings: 12,
      yields: '36 cookies',
      tags: ['baking', 'sweet', 'quick', 'dessert'],
      intro: 'Thin, crisp cookies with liquorice, white chocolate and almonds, stirred together with a spoon.',
      source: { name: 'Gitte Hansen · Noget i ovnen', url: 'https://nogetiovnen.dk/cookies-med-lakrids-mandler-og-hvid-chokolade-saa-laekre/' },
      ingredients: [
        { key: 'icing sugar', qty: 2, unit: 'dl' },
        { key: 'vanilla sugar', qty: 2, unit: 'tsp' },
        { key: 'butter', qty: 60, unit: 'g', note: 'melted' },
        { key: 'eggs', qty: 1, unit: '', name: 'egg', plural: 'eggs' },
        { key: 'almonds', qty: 2, unit: 'handful', name: 'almonds, roughly chopped' },
        { key: 'white chocolate', qty: 100, unit: 'g', note: 'roughly chopped' },
        { key: 'wheat flour', qty: 1.5, unit: 'dl' },
        { key: 'baking soda', qty: 0.5, unit: 'tsp' },
        { key: 'liquorice powder', qty: 2, unit: 'tsp' },
        { key: 'liquorice syrup', qty: 1, unit: 'tsp' },
        { key: 'salt', qty: 1, unit: 'pinch' }
      ],
      steps: [
        { id: 'preheat', title: 'Preheat oven', text: '175 °C fan (200 °C conventional). Line trays.', equipment: 'oven', duration: 12, hands: 'none' },
        { id: 'mix', title: 'Mix the dough', text: 'Mix {icing sugar}, {liquorice powder} and {vanilla sugar}. Stir in {butter}, {liquorice syrup} and {eggs}. Add {white chocolate} and {almonds}. Mix {baking soda}, {salt} and {wheat flour} and stir in. A spoon is enough.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'scoop', title: 'Scoop', text: 'Small blobs with two teaspoons, spaced well apart. They spread.', equipment: 'board', duration: 6, hands: 'full', after: ['mix'] },
        { id: 'bake', title: 'Bake', text: '7–8 min per tray.', equipment: 'oven', duration: 24, hands: 'light', after: ['scoop', 'preheat'] },
        { id: 'cool', title: 'Cool', text: 'On a rack. They crisp as they cool.', equipment: 'counter', duration: 15, hands: 'none', after: ['bake'] }
      ],
      notes: [
        { title: 'Swaps', text: 'Hazelnuts for almonds, dark chocolate for white, cocoa for liquorice powder. Or leave the extras out.' }
      ]
    },
    /* ================================================================ */
    /* Breakfast staples                                                  */
    /* ================================================================ */
    {
      id: 'granola',
      batch: true,
      name: 'Homemade granola',
      color: 'ochre',
      servings: 10,
      yields: 'about 1 kg',
      tags: ['breakfast', 'make-ahead', 'sweet', 'baking'],
      intro: 'Nuts, seeds, oats and spelt flakes coated in bubbling honey butter with vanilla and cinnamon, baked golden and turned every five minutes.',
      ingredients: [
        { key: 'mixed nuts', qty: 200, unit: 'g', name: 'nuts', note: 'cashews, almonds, hazelnuts' },
        { key: 'mixed seeds', qty: 200, unit: 'g', name: 'seeds & kernels', note: 'sunflower, pumpkin, linseed' },
        { key: 'oats', qty: 200, unit: 'g', name: 'rolled oats' },
        { key: 'spelt flakes', qty: 200, unit: 'g' },
        { key: 'coconut flakes', qty: 50, unit: 'g' },
        { key: 'salt', qty: 2, unit: 'tsp' },
        { key: 'vanilla sugar', qty: 2, unit: 'tsp', note: 'heaped' },
        { key: 'cinnamon', qty: 1, unit: 'tsp', note: 'heaped' },
        { key: 'honey', qty: 100, unit: 'g' },
        { key: 'butter', qty: 50, unit: 'g' }
      ],
      steps: [
        { id: 'preheat', title: 'Preheat oven', text: '180 °C. Line baking trays.', equipment: 'oven', duration: 12, hands: 'none' },
        { id: 'heat', title: 'Honey & butter', text: 'Heat {honey} and {butter} until it bubbles.', equipment: 'saucepan', duration: 5, hands: 'light' },
        { id: 'mix', title: 'Chop & mix', text: 'Meanwhile, chop {mixed nuts} and mix them in a bowl with {mixed seeds}, {oats}, {spelt flakes}, {coconut flakes}, {salt}, {vanilla sugar} and {cinnamon}.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'coat', title: 'Coat & spread', text: 'Pour the hot honey butter over, mix well and spread out on the trays.', equipment: 'board', duration: 3, hands: 'full', after: ['heat', 'mix'] },
        { id: 'bake', title: 'Bake', text: 'Bake at 180 °C, turning every 5 min. Expect it to be done after 15–20 min.', equipment: 'oven', duration: 18, hands: 'light', after: ['coat', 'preheat'] },
        { id: 'cool', title: 'Cool', text: 'Leave to cool on the trays, then store in an airtight jar.', equipment: 'counter', duration: 20, hands: 'none', after: ['bake'] }
      ],
      notes: [
        { title: 'Pour it hot', text: 'Bubbling honey butter runs thin and coats everything evenly. Let it cool and it clumps in one corner.' },
        { title: 'Turn every 5 minutes', text: 'The edges of the tray brown first. Turning keeps the colour even, and the last few minutes go fast.' },
        { title: 'Crisps as it cools', text: 'It is still a little soft straight out of the oven. It turns crunchy on the tray.' }
      ]
    },

    {
      id: 'apple-compote',
      batch: true,
      name: 'Apple compote',
      color: 'sage',
      servings: 6,
      tags: ['breakfast', 'make-ahead', 'sweet'],
      intro: 'Æblemos: apples cooked slowly with lemon and vanilla, then thickened with jam sugar until it has the consistency you like.',
      ingredients: [
        { key: 'apples', qty: 3, unit: '', name: 'apple', plural: 'apples', note: 'ideally Belle de Boskoop' },
        { key: 'lemon', qty: 1, unit: '', name: 'very large lemon', note: 'juice' },
        { key: 'jam sugar', qty: 80, unit: 'g' },
        { key: 'vanilla pod', qty: 0.5, unit: '', name: 'vanilla pod' },
        { key: 'vanilla sugar', qty: 2, unit: 'tsp' },
        { key: 'salt', qty: 1, unit: 'tsp', note: 'a small one' }
      ],
      steps: [
        { id: 'prep', title: 'Prep the apples', text: 'Don\'t peel {apples}. Just core them and cut into small chunks. Squeeze {lemon}. Split {vanilla pod}.', equipment: 'board', duration: 6, hands: 'full' },
        { id: 'cook', title: 'Cook slowly', text: 'Everything except the jam sugar into a pot: apples, lemon juice, vanilla pod, {vanilla sugar} and {salt}. Low heat, stirring every 5 min, until the apples start to soften.', equipment: 'saucepan', duration: 20, hands: 'light', after: ['prep'] },
        { id: 'sugar', title: 'Jam sugar', text: 'Add {jam sugar} and keep cooking, stirring now and then, until it has the consistency you want.', equipment: 'saucepan', duration: 10, hands: 'light', after: ['cook'] },
        { id: 'jar', title: 'Into a container', text: 'Fish out the vanilla pod and spoon into a container.', equipment: 'board', duration: 2, hands: 'full', after: ['sugar'], holds: 4320 }
      ],
      notes: [
        { title: 'Boskoop apples', text: 'Tart and floury, they fall apart into a soft compote and keep a fresh sourness next to the sugar.' },
        { title: 'Jam sugar last', text: 'Jam sugar contains pectin, which thickens. Added once the apples are soft, it sets the compote without cooking them to mush.' }
      ]
    },
    {
      id: 'butterfly-salmon',
      name: 'Pan-fried butterfly salmon',
      color: 'clay',
      servings: 2,
      tags: ['fish', 'quick', 'weeknight'],
      intro: 'Butterflied salmon fried hot in plenty of butter, four to five minutes a side. Eat it straight away.',
      ingredients: [
        { key: 'salmon', qty: [360, 400], unit: 'g', name: 'butterfly salmon', note: '180–200 g per person' },
        { key: 'salt', qty: null, name: 'salt and pepper' },
        { key: 'butter', qty: null, name: 'plenty of butter' }
      ],
      steps: [
        { id: 'season', title: 'Season', text: 'Season {salmon} with {salt}.', equipment: 'board', duration: 2, hands: 'full' },
        { id: 'heat', title: 'Heat the pan', text: 'Get a pan properly hot, around 7.5 out of 9 on the hob.', equipment: 'pan', duration: 3, hands: 'none' },
        { id: 'fry', title: 'Fry in butter', text: 'Add enough {butter} to cover the whole pan. Fry the salmon 4–5 min per side. Add more butter when you turn it so it doesn\'t fry dry. Eat straight away.', equipment: 'pan', duration: 10, hands: 'full', after: ['season', 'heat'] }
      ],
      notes: [
        { title: 'Butter all the way', text: 'A pan fully covered in butter browns the salmon evenly. Topping it up when you flip keeps the second side from frying dry.' },
        { title: 'Straight to the table', text: 'Salmon keeps cooking as it sits, so it is best eaten the moment it comes out of the pan.' }
      ]
    },

    {
      id: 'asian-coleslaw',
      name: 'Asian coleslaw',
      color: 'heather',
      servings: 4,
      tags: ['salad', 'fresh', 'quick', 'vegetarian'],
      intro: 'Crunchy pointed cabbage, carrot, spring onion, coriander and edamame in a lime, soy and sesame dressing with a little gochugaru heat.',
      ingredients: [
        { key: 'pointed cabbage', qty: 0.33, unit: '', name: 'red pointed cabbage', note: 'grated' },
        { key: 'carrots', qty: 2, unit: '', name: 'large carrot', plural: 'large carrots', note: 'grated' },
        { key: 'spring onions', qty: 3, unit: '', name: 'spring onion', plural: 'spring onions', note: 'finely chopped' },
        { key: 'fresh coriander', qty: 0.5, unit: 'bunch', name: 'coriander', note: 'finely chopped' },
        { key: 'edamame beans', qty: 50, unit: 'g', name: 'edamame beans' },
        { key: 'limes', qty: 1, unit: '', name: 'large lime', note: 'juice, about 2 tbsp' },
        { key: 'soy sauce', qty: 2, unit: 'tbsp', name: 'soy' },
        { key: 'sesame oil', qty: 1, unit: 'tbsp' },
        { key: 'olive oil', qty: 1, unit: 'tbsp' },
        { key: 'honey', qty: 1, unit: 'tsp' },
        { key: 'gochugaru', qty: 1, unit: 'tsp', name: 'gochugaru chilli' },
        { key: 'sesame seeds', qty: null, name: 'sesame seeds, to garnish' }
      ],
      steps: [
        { id: 'veg', title: 'Grate & chop', text: 'Grate {pointed cabbage} and {carrots}. Finely chop {spring onions} and {fresh coriander}. Add {edamame beans}.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'dressing', title: 'Shake the dressing', text: 'Shake together the juice of {limes}, {soy sauce}, {sesame oil}, {olive oil}, {honey} and {gochugaru}.', equipment: 'board', duration: 2, hands: 'full', holds: 120 },
        { id: 'toss', title: 'Dress & serve', text: 'Pour the dressing over and toss. Sprinkle with {sesame seeds}.', equipment: 'board', duration: 1, hands: 'full', after: ['veg', 'dressing'], holds: 30 }
      ],
      notes: [
        { title: 'Grate, don\'t slice', text: 'Grated cabbage and carrot take up the dressing quickly and stay crunchy, so the slaw is ready as soon as it is tossed.' }
      ]
    },
    {
      id: 'aebleskiver',
      name: 'Æbleskiver',
      color: 'ochre',
      servings: 6,
      yields: 'about 45 small æbleskiver',
      tags: ['dessert', 'sweet', 'baking', 'christmas'],
      intro: 'Light, round Danish pancake balls with extra cardamom, cinnamon and lemon, turned once and fried in plenty of butter. Icing sugar and jam on the side.',
      source: { name: 'Valdemarsro', url: 'https://www.valdemarsro.dk/aebleskiver/' },
      ingredients: [
        { key: 'vanilla pod', qty: 0.5, unit: '', name: 'vanilla pod' },
        { key: 'wheat flour', qty: 320, unit: 'g' },
        { key: 'sugar', qty: 2, unit: 'tsp' },
        { key: 'cardamom', qty: 3.5, unit: 'tsp', name: 'ground cardamom' },
        { key: 'cinnamon', qty: 1, unit: 'tsp', note: 'heaped' },
        { key: 'baking powder', qty: 0.5, unit: 'tsp' },
        { key: 'baking soda', qty: 1, unit: 'tsp', name: 'bicarbonate of soda' },
        { key: 'salt', qty: 1, unit: 'tsp' },
        { key: 'lemon', qty: 1.5, unit: '', name: 'organic lemon', plural: 'organic lemons', note: 'finely grated zest' },
        { key: 'eggs', qty: 3, unit: '', name: 'egg', plural: 'eggs' },
        { key: 'buttermilk', qty: 4.5, unit: 'dl' },
        { id: 'butter-melted', key: 'butter', qty: 30, unit: 'g', note: 'melted' },
        { id: 'butter-fry', key: 'butter', qty: null, name: 'plenty of butter for frying' },
        { key: 'icing sugar', qty: 100, unit: 'g', note: 'to serve' },
        { key: 'jam', qty: 100, unit: 'g', note: 'to serve' }
      ],
      steps: [
        { id: 'melt', title: 'Melt butter', text: 'Melt {butter-melted}.', equipment: 'microwave', duration: 1, hands: 'none' },
        { id: 'dry', title: 'Dry mix', text: 'Split {vanilla pod} and scrape out the seeds. Mix {wheat flour}, {sugar}, vanilla seeds, {cardamom}, {cinnamon}, {baking powder}, {baking soda}, {salt} and the zest of {lemon} in a bowl.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'wet', title: 'Yolks & buttermilk', text: 'Separate {eggs}. Stir the yolks with {buttermilk} and the melted butter, then stir into the dry mix.', equipment: 'board', duration: 4, hands: 'full', after: ['dry', 'melt'] },
        { id: 'whites', title: 'Whisk the whites', text: 'Whisk the egg whites completely stiff.', equipment: 'board', duration: 4, hands: 'full', after: ['wet'] },
        { id: 'fold', title: 'Fold in', text: 'Stir 2 tbsp of the whites into the batter first, then gently fold in the rest without knocking the air out.', equipment: 'board', duration: 2, hands: 'full', after: ['whites'], holds: 10 },
        { id: 'heat', title: 'Heat the pan', text: 'Æbleskive pan on medium-high.', equipment: 'pan', duration: 4, hands: 'none' },
        { id: 'fry', title: 'Fry in batches', text: 'Plenty of {butter-fry} in every hole, every batch. Fill each hole 4/5 full. As soon as the edges set, turn each one half a turn straight away, with no extra batter on top. Keep turning until golden all over and cooked through.', equipment: 'pan', duration: 45, hands: 'full', after: ['fold', 'heat'] },
        { id: 'serve', title: 'Serve', text: 'Warm, with {icing sugar} and {jam}.', equipment: 'board', duration: 1, hands: 'full', after: ['fry'] }
      ],
      notes: [
        { title: 'Your changes', text: 'On top of Valdemarsro: 2 tsp more cardamom, a heaped tsp of cinnamon, half again as much lemon zest and ½ tsp more salt. Fill 4/5 and turn half a turn at once instead of topping up with extra batter.' },
        { title: 'Butter every time', text: 'Plenty of butter in every hole for each batch gives the crisp golden shell and stops them sticking.' },
        { title: 'Stiff whites, no waiting', text: 'The whites make them airy, so fold them in last and fry straight away. You can mix the rest of the batter ahead.' }
      ]
    },

    {
      id: 'brunkager',
      batch: true,
      name: 'Brunkager',
      color: 'birch',
      servings: 30,
      yields: 'about 300 thin cookies, 5 trays',
      tags: ['dessert', 'sweet', 'baking', 'christmas', 'make-ahead'],
      intro: 'Thin, crisp Danish spice cookies with syrup, cinnamon, cloves and almonds. The dough rests a day in the fridge before it is sliced paper-thin.',
      ingredients: [
        { key: 'margarine', qty: 250, unit: 'g' },
        { key: 'sugar', qty: 200, unit: 'g' },
        { key: 'dark syrup', qty: 300, unit: 'g' },
        { key: 'potash', qty: 2, unit: 'tsp', note: 'mixed with 2 tbsp cold water' },
        { key: 'ground cloves', qty: 1, unit: 'tsp' },
        { key: 'cinnamon', qty: 2, unit: 'tsp' },
        { key: 'almonds', qty: 100, unit: 'g' },
        { key: 'wheat flour', qty: 500, unit: 'g' }
      ],
      steps: [
        { id: 'syrup', title: 'Boil syrup & sugar', text: 'Heat {dark syrup} and {sugar} slowly until it bubbles. Keep it there 3–4 min, below 105 °C.', equipment: 'saucepan', duration: 10, hands: 'light' },
        { id: 'margarine', title: 'Melt in margarine', text: 'Add {margarine} and let it melt. You can turn off the heat now.', equipment: 'saucepan', duration: 3, hands: 'light', after: ['syrup'] },
        { id: 'cool', title: 'Cool to 40–50 °C', text: 'Let it cool to 40–50 °C before anything else goes in, about 15 min.', equipment: 'saucepan', duration: 15, hands: 'none', after: ['margarine'] },
        { id: 'potash', title: 'Potash, spices, half the flour', text: 'Stir in {potash} (in its water) first and mix well. Then {ground cloves}, {cinnamon}, {almonds} and half the {wheat flour}. Fold until you have a fairly runny dough.', equipment: 'board', duration: 5, hands: 'full', after: ['cool'] },
        { id: 'knead', title: 'Knead in the rest', text: 'Work in the remaining flour while kneading. It is very sticky at first, so use a dough scraper.', equipment: 'board', duration: 10, hands: 'full', after: ['potash'] },
        { id: 'logs', title: 'Roll into logs', text: 'Roll into logs 4 cm thick.', equipment: 'board', duration: 8, hands: 'full', after: ['knead'] },
        { id: 'rest', title: 'Rest in the fridge', text: 'Ideally 24 hours, so the dough can rise and the spices develop.', equipment: 'counter', duration: 1440, hands: 'none', after: ['logs'], holds: 4320 },
        { id: 'preheat', title: 'Preheat oven', text: '200 °C fan, shelf at the top.', equipment: 'oven', duration: 15, hands: 'none' },
        { id: 'bake', title: 'Slice & bake, tray by tray', text: 'For each of the 5 trays: slice 2–2.5 mm thick and lay 2 cm apart on baking paper (about 10 min), then bake at the top of the oven at 200 °C fan for 5 min 25 s to 5 min 30 s. Watch the colour in the last 30 seconds; it changes fast. You can\'t slice while a tray bakes, so it goes one tray at a time.', equipment: 'oven', duration: 78, hands: 'full', after: ['rest', 'preheat'] }
      ],
      notes: [
        { title: 'Below 105 °C', text: 'Holding the syrup just under 105 °C boils off its water, which gives more crunch. Above 115 °C the sugar sets too hard, the dough is hard to shape and it turns bitter.' },
        { title: 'Cool before the potash', text: 'If the syrup is still hot, the potash reacts with it too quickly and the dough won\'t rise as it should.' },
        { title: 'A day in the fridge', text: 'Potash works very slowly, so the dough needs time to rise. The rest also lets the spices develop.' },
        { title: 'One tray at a time', text: 'Slicing a tray takes about 10 minutes and baking needs your eyes the whole time, so slicing and baking alternate: about 15½ minutes per tray, 5 trays.' }
      ]
    },

    {
      id: 'lasagne',
      name: 'Lasagne',
      color: 'clay',
      cuisine: 'italian',
      servings: 5,
      tags: ['pasta', 'for a crowd', 'comforting', 'weekend', 'slow'],
      intro: 'A long-simmered meat sauce with red wine and a parmesan rind, layered with mozzarella and a parmesan mornay, finished with blue cheese.',
      ingredients: [
        { key: 'beef mince', qty: 1000, unit: 'g', name: 'minced meat' },
        { key: 'celery', qty: 4, unit: '', name: 'celery stalks' },
        { key: 'carrots', qty: 4, unit: '', name: 'small carrot', plural: 'small carrots' },
        { key: 'red onion', qty: 4, unit: '', name: 'red onion', plural: 'red onions' },
        { key: 'garlic', qty: 4, unit: 'clove', note: 'large' },
        { key: 'passata', qty: 800, unit: 'g', name: 'tomato passata' },
        { key: 'red wine', qty: 2.5, unit: 'dl' },
        { id: 'milk-sauce', key: 'milk', qty: 1, unit: 'dl' },
        { key: 'parmesan rind', qty: 1, unit: '', name: 'parmesan rind', note: 'very important' },
        { key: 'bay leaves', qty: 1, unit: '', name: 'bay leaf' },
        { key: 'dried oregano', qty: null, name: 'oregano' },
        { key: 'dried thyme', qty: null, name: 'thyme' },
        { key: 'chili flakes', qty: 1, unit: 'pinch', name: 'chilli' },
        { id: 'salt-sauce', key: 'salt', qty: null, name: 'salt and black pepper' },
        { key: 'lasagne sheets', qty: null, name: 'lasagne sheets' },
        { key: 'mozzarella', qty: 250, unit: 'g' },
        { key: 'blue cheese', qty: 200, unit: 'g' },
        { id: 'parm-top', key: 'parmesan', qty: 50, unit: 'g', note: 'for the top' },
        { id: 'milk-bech', key: 'milk', qty: 6, unit: 'dl', note: 'for the béchamel' },
        { key: 'butter', qty: 50, unit: 'g' },
        { key: 'wheat flour', qty: 50, unit: 'g' },
        { key: 'nutmeg', qty: 0.5, unit: '', name: 'whole nutmeg', note: 'grated' },
        { id: 'parm-mornay', key: 'parmesan', qty: 50, unit: 'g', note: 'for the mornay' },
        { id: 'salt-bech', key: 'salt', qty: null, name: 'salt and pepper (white if you\'re fancy)' }
      ],
      steps: [
        { id: 'chop', title: 'Chop the veg', text: 'Chop {red onion}, {celery} and {carrots} all the same size, about 5 × 5 mm. Grate {garlic}.', equipment: 'board', duration: 15, hands: 'full' },
        { id: 'brown', title: 'Brown the meat', text: 'Very hot pot. Brown {beef mince} in batches of 300–400 g so it has room, until the water has gone and a fond forms on the bottom. Lift each batch out.', equipment: 'pot', duration: 20, hands: 'full' },
        { id: 'veg', title: 'Sweat the veg', text: 'In the empty pot with the fond: carrots for 2 min, then onion, then celery and garlic.', equipment: 'pot', duration: 8, hands: 'full', after: ['chop', 'brown'] },
        { id: 'wine', title: 'Reduce the wine', text: 'Add all the {red wine} and let 80% of it cook away.', equipment: 'pot', duration: 6, hands: 'light', after: ['veg'] },
        { id: 'passata', title: 'Passata & rind', text: 'Meat back in with {passata}, {parmesan rind} and {bay leaves}. Turn down to a simmer.', equipment: 'pot', duration: 2, hands: 'full', after: ['wine'] },
        { id: 'simmer', title: 'Simmer 2–6 hours', text: 'Simmer for 2–6 hours. Stir every 30 min.', equipment: 'pot', duration: 180, hands: 'none', after: ['passata'] },
        { id: 'finish', title: 'Finish the sauce', text: '20 min before the lasagne goes in: add {milk-sauce}, {dried oregano}, {dried thyme} and {chili flakes}. Season with {salt-sauce}. Fish out the bay leaf and the parmesan rind.', equipment: 'pot', duration: 3, hands: 'full', after: ['simmer'], holds: 30 },
        { id: 'roux', title: 'Roux', text: 'Melt {butter} over medium heat, add {wheat flour} and cook the roux 3–4 min.', equipment: 'saucepan', duration: 4, hands: 'full' },
        { id: 'bechamel', title: 'Béchamel to mornay', text: 'Add 200 ml of the {milk-bech}, bring it back up to heat, then keep adding milk a little at a time until it is all in. It takes a while to thicken because the milk cools it down. Add {nutmeg}, {parm-mornay} and {salt-bech}, and taste.', equipment: 'saucepan', duration: 12, hands: 'full', after: ['roux'], holds: 30 },
        { id: 'preheat', title: 'Preheat oven', text: 'Around 200 °C.', equipment: 'oven', duration: 15, hands: 'none' },
        { id: 'build', title: 'Build the lasagne', text: 'Meat sauce on the bottom. Then layers of {lasagne sheets}, meat sauce, {mozzarella} and mornay. Finish with {blue cheese} and {parm-top}.', equipment: 'board', duration: 10, hands: 'full', after: ['finish', 'bechamel'] },
        { id: 'bake', title: 'Bake', text: 'Bake until bubbling and golden, about 40 min.', equipment: 'oven', duration: 40, hands: 'none', after: ['build', 'preheat'] }
      ],
      notes: [
        { title: 'Same-size dice', text: 'Cut to the same 5 mm, the vegetables cook evenly and melt into the sauce together.' },
        { title: 'Brown in batches', text: 'A crowded pot steams the meat. Small batches in a very hot pot brown it and leave a fond that the vegetables and wine lift back up.' },
        { title: 'The parmesan rind', text: 'Simmered for hours, it gives the sauce a deep savoury base. Take it out before layering.' },
        { title: 'Oven', text: 'The oven temperature and baking time are estimates. Adjust to how you usually bake it.' }
      ]
    },
    {
      id: 'crispy-potatoes',
      name: 'Crispy oven potatoes',
      color: 'ochre',
      servings: 3,
      tags: ['side', 'vegetarian', 'potatoes'],
      intro: 'Small potatoes parboiled, roughed up in a colander and roasted hot until the edges shatter.',
      ingredients: [
        { key: 'potatoes', qty: 500, unit: 'g', name: 'small potatoes' },
        { id: 'salt-water', key: 'salt', qty: null, name: 'salt for the water' },
        { key: 'olive oil', qty: null, name: 'olive oil' },
        { key: 'salt', qty: null, name: 'salt and pepper' },
        { key: 'fresh thyme', qty: null, name: 'seasoning of choice, e.g. thyme and rosemary' }
      ],
      steps: [
        { id: 'preheat', title: 'Preheat oven', text: '220 °C, shelf at the top.', equipment: 'oven', duration: 15, hands: 'none' },
        { id: 'halve', title: 'Halve', text: 'Halve {potatoes}.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'water', title: 'Boil water', text: 'A pot of water with {salt-water} on to boil.', equipment: 'pot', duration: 10, hands: 'none' },
        { id: 'boil', title: 'Boil the potatoes', text: 'At least 10 min, until a knife goes through with ease.', equipment: 'pot', duration: 12, hands: 'light', after: ['halve', 'water'] },
        { id: 'rough', title: 'Drain & rough up', text: 'Drain, then toss them hard in the colander to rough up the edges.', equipment: 'board', duration: 2, hands: 'full', after: ['boil'] },
        { id: 'dress', title: 'Dress', text: 'Dress with {olive oil}, {salt} and {fresh thyme}.', equipment: 'board', duration: 2, hands: 'full', after: ['rough'] },
        { id: 'roast', title: 'Roast', text: 'Top of the oven at 220 °C for 40–50 min, until crispy.', equipment: 'oven', duration: 45, hands: 'none', after: ['dress', 'preheat'], holds: 10 }
      ],
      notes: [
        { title: 'Rough edges, crisp edges', text: 'Shaking the boiled potatoes in the colander frays the outside into a starchy mash, and that is what turns crunchy in the oven.' },
        { title: 'Boil until soft', text: 'Fully tender inside before roasting means fluffy middles; the oven only has to do the crust.' }
      ]
    },

    /* ================================================================ */
    /* Burritos                                                           */
    /* ================================================================ */
    {
      id: 'burrito-assembly',
      name: 'Burrito assembly',
      cuisine: 'mexican',
      color: 'ochre',
      servings: 6,
      yields: '6 burritos',
      tags: ['burrito', 'sharing'],
      intro: 'The base for burrito night: warm pancakes, lime and coriander rice, cheddar, crisp salad and avocado. Filled with the beans, pico de gallo and chicken, rolled up and toasted in the pan.',
      ingredients: [
        { key: 'burrito pancakes', qty: 6, unit: '' },
        { key: 'cheddar', qty: 1, unit: 'block', name: 'cheddar cheese' },
        { key: 'lettuce', qty: 1, unit: 'head', name: 'iceberg or romaine lettuce' },
        { key: 'rice', qty: 1, unit: 'dl' },
        { key: 'water', qty: 1.5, unit: 'dl', name: 'water for the rice' },
        { key: 'limes', qty: 0.5, unit: '', name: 'lime' },
        { key: 'fresh coriander', qty: null, name: 'chopped coriander' },
        { key: 'avocados', qty: 2, unit: '' }
      ],
      steps: [
        { id: 'rice-boil', title: 'Boil water', text: 'Bring {water} to the boil in a saucepan.', equipment: 'saucepan', duration: 4, hands: 'none' },
        { id: 'rice-cook', title: 'Cook the rice', text: 'Add {rice}, turn down to a simmer and put the lid on. Time depends on the packet: ours takes 18 min.', equipment: 'saucepan', duration: 18, hands: 'none', after: ['rice-boil'] },
        { id: 'rice', title: 'Dress the rice', text: 'Stir juice of {limes} and {fresh coriander} into the rice.', equipment: 'saucepan', duration: 2, hands: 'full', after: ['rice-cook'], holds: 60 },
        { id: 'cheese-salad', title: 'Cheese & salad', text: 'Grate {cheddar}. Shred {lettuce}.', equipment: 'board', duration: 6, hands: 'full', holds: 60 },
        { id: 'avocado', title: 'Slice avocado', text: 'Halve, stone and slice {avocados}.', equipment: 'board', duration: 3, hands: 'full', holds: 15 },
        { id: 'warm', title: 'Warm the pancakes', text: 'Dry pan, medium heat, about 20 s per side. Keep {burrito pancakes} warm under a tea towel.', equipment: 'pan', duration: 5, hands: 'light', holds: 10 },
        { id: 'roll', title: 'Fill & roll', text: 'Fill each pancake down the middle with rice, beans, chicken, cheese, salad, avocado and pico de gallo. Fold in the sides and roll up tightly.', equipment: 'board', duration: 6, hands: 'full', after: ['rice', 'cheese-salad', 'avocado', 'warm', 'refried-beans:season', 'pico-de-gallo:mix', 'mexi-chicken:fry'] },
        { id: 'toast', title: 'Toast the burritos', text: 'Medium heat, seam side down first so they stay closed. 2–3 min per side until golden. In batches if the pan is full.', equipment: 'pan', duration: 12, hands: 'light', after: ['roll'] }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'refried-beans',
      name: 'Refried beans',
      cuisine: 'mexican',
      color: 'heather',
      servings: 6,
      tags: ['burrito', 'vegetarian', 'make-ahead'],
      intro: 'Black beans simmered slowly with lime, cumin and coriander, mashed as they go.',
      ingredients: [
        { key: 'olive oil', qty: null },
        { key: 'black beans', qty: 2, unit: 'can' },
        { key: 'water', qty: 2, unit: 'dl' },
        { key: 'limes', qty: 1, unit: '', name: 'lime' },
        { id: 'lime-extra', key: 'limes', qty: 1, unit: '', name: 'lime', note: 'extra, for seasoning' },
        { key: 'ground cumin', qty: 2, unit: 'tsp' },
        { key: 'ground coriander', qty: 1, unit: 'tsp' },
        { key: 'salt', qty: null, name: 'salt and pepper' }
      ],
      steps: [
        { id: 'simmer', title: 'Simmer & mash', text: 'Add {olive oil}, {black beans}, {water}, juice of {limes}, {ground cumin}, {ground coriander} and {salt} to a pot. Simmer slowly for 30 min, stirring and mashing the beans now and then.', equipment: 'pot', duration: 30, hands: 'light', holds: 30 },
        { id: 'season', title: 'Season the beans', text: 'Taste. Season with salt, pepper and juice from {lime-extra} if they need it.', equipment: 'pot', duration: 1, hands: 'full', after: ['simmer'], holds: 30 }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'pico-de-gallo',
      name: 'Pico de gallo',
      cuisine: 'mexican',
      color: 'clay',
      servings: 6,
      tags: ['burrito', 'fresh', 'vegetarian', 'quick', 'make-ahead'],
      intro: 'Finely chopped red onion, tomato and coriander with lime. Ten minutes, and it keeps in the fridge.',
      ingredients: [
        { key: 'red onion', qty: 1, unit: '', note: 'finely chopped' },
        { key: 'tomatoes', qty: 200, unit: 'g', note: 'finely chopped' },
        { key: 'fresh coriander', qty: 0.5, unit: 'bunch', name: 'coriander', note: 'finely chopped' },
        { key: 'limes', qty: 1, unit: '', name: 'lime' },
        { key: 'ground cumin', qty: null },
        { key: 'ground coriander', qty: null },
        { key: 'salt', qty: null, name: 'salt and pepper' }
      ],
      steps: [
        { id: 'chop', title: 'Chop', text: 'Finely chop {red onion}, {tomatoes} and {fresh coriander}.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'mix', title: 'Mix & season', text: 'Stir in juice of {limes}. Season with {ground cumin}, {ground coriander}, {salt} to taste. Keeps in the fridge.', equipment: 'board', duration: 2, hands: 'full', after: ['chop'], holds: 240 }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'mexi-chicken',
      name: 'Pan-fried mexi-chicken',
      cuisine: 'mexican',
      color: 'fjord',
      servings: 6,
      tags: ['burrito', 'chicken', 'spicy'],
      intro: 'Chicken in a cumin, oregano, thyme and chipotle rub, marinated and fried hard on high heat.',
      ingredients: [
        { key: 'chicken', qty: 600, unit: 'g' },
        { key: 'olive oil', qty: null },
        { key: 'salt', qty: 2, unit: 'tsp' },
        { key: 'black pepper', qty: 2, unit: 'tsp', name: 'pepper' },
        { key: 'ground cumin', qty: 2, unit: 'tsp' },
        { key: 'ground coriander', qty: 1, unit: 'tsp' },
        { key: 'dried oregano', qty: 1, unit: 'tsp', name: 'oregano' },
        { key: 'dried thyme', qty: 1, unit: 'tsp', name: 'thyme' },
        { key: 'chipotle chili', qty: [1, 2], unit: 'tsp' }
      ],
      steps: [
        { id: 'rub', title: 'Cut & spice', text: 'Cut {chicken} into even pieces of about 100 g. Toss with {olive oil}, {salt}, {black pepper}, {ground cumin}, {ground coriander}, {dried oregano}, {dried thyme} and {chipotle chili}.', equipment: 'board', duration: 6, hands: 'full' },
        { id: 'marinate', title: 'Marinate', text: 'At least 30 min.', equipment: 'counter', duration: 30, hands: 'none', after: ['rub'], holds: 240 },
        { id: 'fry', title: 'Fry chicken', text: 'High heat, around 10 min in total, turning until browned all over and cooked through.', equipment: 'pan', duration: 10, hands: 'light', after: ['marinate'], holds: 10 }
      ]
    }
  ]
};
