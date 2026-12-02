/*
  Cookbook data.

  Adding a recipe: copy one of the objects in `recipes` and edit it.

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
    after      ids of steps that must finish first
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

  aisles: ['Produce', 'Meat', 'Dairy & chilled', 'Frozen', 'Pantry', 'Spices', 'Other'],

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
    'chicken thighs': { aisle: 'Meat' },
    'feta': { aisle: 'Dairy & chilled' },
    'butter': { aisle: 'Dairy & chilled' },
    'cream': { aisle: 'Dairy & chilled' },
    'parmesan': { aisle: 'Dairy & chilled' },
    'greek yogurt': { aisle: 'Dairy & chilled' },
    'gnocchi': { aisle: 'Dairy & chilled' },
    'mayonnaise': { aisle: 'Dairy & chilled' },
    'spinach': { aisle: 'Frozen' },
    'peas': { aisle: 'Frozen' },
    'broad beans': { aisle: 'Pantry' },
    'chickpeas': { aisle: 'Pantry' },
    'walnuts': { aisle: 'Pantry' },
    'tahini': { aisle: 'Pantry' },
    'bread flour': { aisle: 'Pantry' },
    'dry yeast': { aisle: 'Pantry' },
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
      id: 'gnocchi-roast-salad',
      name: 'Gnocchi & roast salad',
      intro: 'Pan-fried gnocchi in a lemony spinach cream, next to a roast carrot and beet salad that happily waits.',
      tags: ['vegetarian', 'comforting'],
      items: [
        { id: 'roast-salad', servings: 4 },
        { id: 'gnocchi', servings: 2 }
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
      tags: ['fresh', 'vegetarian', 'make-ahead', 'for a crowd'],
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
        { id: 'preheat', title: 'Preheat oven', text: 'Preheat to 200 °C.', equipment: 'oven', duration: 10, hands: 'none' },
        { id: 'cut', title: 'Cut the roots', text: 'Peel and cut {carrots} and {beetroot} into chunks. Toss with {oil-roast} and salt.', equipment: 'board', duration: 8, hands: 'full' },
        { id: 'roast', title: 'Roast', text: 'Roast carrots and beets, 55 min. {za\'atar} on top for the last 5.', equipment: 'oven', duration: 55, hands: 'none', after: ['preheat', 'cut'] },
        { id: 'walnuts', title: 'Toast walnuts', text: '{walnuts}, dry pan, medium, 10 min. Shake every 2 min. Done when fragrant.', equipment: 'pan', duration: 10, hands: 'light', holds: 60 },
        { id: 'vinaigrette', title: 'Vinaigrette', text: 'Whisk {oil-dress}, {cider vinegar}, {dijon mustard}, {honey}, {shallot} finely chopped, salt and pepper.', equipment: 'board', duration: 5, hands: 'full' },
        { id: 'feta-beans', title: 'Feta & beans', text: 'Crumble {feta}. Drain and rinse {broad beans}.', equipment: 'board', duration: 3, hands: 'full' },
        { id: 'toss', title: 'Toss the salad', text: 'Toss the warm roast veg with beans, feta and vinaigrette. Walnuts on top.', equipment: 'board', duration: 3, hands: 'full', after: ['roast', 'walnuts', 'vinaigrette', 'feta-beans'], holds: 20 }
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
      name: 'Creamy lemon gnocchi',
      color: 'clay',
      servings: 2,
      tags: ['comforting', 'quick', 'vegetarian', 'weeknight'],
      intro: 'Shop-bought gnocchi fried golden in butter, under a quick spinach, pea and cream sauce lifted with lemon and parmesan.',
      ingredients: [
        { key: 'gnocchi', qty: 350, unit: 'g' },
        { id: 'butter-pan', key: 'butter', qty: 2, unit: 'tbsp' },
        { id: 'butter-sauce', key: 'butter', qty: 1, unit: 'tbsp' },
        { key: 'garlic', qty: 2, unit: 'clove' },
        { key: 'chili flakes', qty: 1, unit: 'pinch' },
        { key: 'spinach', qty: 150, unit: 'g', name: 'frozen spinach' },
        { key: 'peas', qty: 1, unit: 'dl', name: 'frozen peas' },
        { key: 'white wine', qty: 0.5, unit: 'dl' },
        { key: 'cream', qty: 1, unit: 'dl' },
        { key: 'lemon', qty: 1, unit: '', note: 'zest and juice' },
        { key: 'parmesan', qty: [30, 40], unit: 'g' }
      ],
      steps: [
        { id: 'thaw', title: 'Thaw spinach', text: '{spinach}, thaw.', equipment: 'microwave', duration: 4, hands: 'none' },
        { id: 'prep', title: 'Sauce prep', text: 'Chop {garlic}. Zest {lemon}. Grate {parmesan}. Wring out the spinach.', equipment: 'board', duration: 5, hands: 'full', after: ['thaw'] },
        { id: 'heat', title: 'Heat pan', text: 'Medium, {butter-pan}.', equipment: 'pan', duration: 2, hands: 'none' },
        { id: 'fry', title: 'Fry gnocchi', text: '{gnocchi} in. Toss every 2 min. Done when golden on two sides.', equipment: 'pan', duration: 9, hands: 'light', after: ['heat'] },
        { id: 'base', title: 'Sauce base', text: 'Medium. {butter-sauce}, garlic and {chili flakes} 10 s, spinach 1 min, {peas}.', equipment: 'saucepan', duration: 2, hands: 'full', after: ['prep'] },
        { id: 'reduce', title: 'Wine & cream', text: 'High. {white wine}, boil. {cream}, boil. Taste.', equipment: 'saucepan', duration: 3, hands: 'full', after: ['base'] },
        { id: 'finish', title: 'Finish sauce', text: 'Off the heat. Zest and parmesan in.', equipment: 'saucepan', duration: 1, hands: 'full', after: ['reduce'] },
        { id: 'serve', title: 'Serve', text: 'Lemon juice over the gnocchi, sauce over, serve.', equipment: 'pan', duration: 1, hands: 'full', after: ['fry', 'finish'] }
      ],
      notes: [
        { title: 'No boiling', text: 'Packet gnocchi fried straight from the bag get a crisp crust and stay soft inside. Leave them alone between tosses so they colour.' },
        { title: 'Dry spinach, silky sauce', text: 'Wring the thawed spinach hard. Water left in it thins the cream and dulls the flavour.' },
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
      intro: 'Soft pocket breads baked on a screaming-hot tray. Most of the time is the dough rising on its own.',
      ingredients: [
        { key: 'bread flour', qty: 500, unit: 'g', name: 'flour' },
        { key: 'dry yeast', qty: 1, unit: 'sachet', note: '7 g' },
        { key: 'sugar', qty: 1, unit: 'tsp' },
        { key: 'salt', qty: 1.5, unit: 'tsp' },
        { key: 'water', qty: 3, unit: 'dl', name: 'lukewarm water' },
        { key: 'olive oil', qty: 2, unit: 'tbsp' }
      ],
      steps: [
        { id: 'dough', title: 'Make the dough', text: 'Stir {water}, {dry yeast} and {sugar}. Add {bread flour}, {salt} and {olive oil}. Knead 8 min until smooth and springy.', equipment: 'board', duration: 12, hands: 'full' },
        { id: 'rise', title: 'Rise', text: 'Cover and leave somewhere warm until doubled, about 1 hour.', equipment: 'counter', duration: 60, hands: 'none', after: ['dough'], holds: 30 },
        { id: 'shape', title: 'Shape', text: 'Divide into 8 balls. Roll each to about 15 cm, 5 mm thick.', equipment: 'board', duration: 8, hands: 'full', after: ['rise'] },
        { id: 'rest', title: 'Rest', text: 'Rest under a tea towel while the oven heats.', equipment: 'counter', duration: 10, hands: 'none', after: ['shape'] },
        { id: 'preheat', title: 'Preheat oven', text: '250 °C with a baking tray inside.', equipment: 'oven', duration: 15, hands: 'none' },
        { id: 'bake', title: 'Bake', text: '2–3 at a time on the hot tray, 3–4 min until puffed. Stack in a towel so they stay soft.', equipment: 'oven', duration: 12, hands: 'light', after: ['rest', 'preheat'], holds: 30 }
      ],
      notes: [
        { title: 'Why they puff', text: 'The hot tray sets the bottom instantly and the water in the dough turns to steam, which blows the bread apart into a pocket.' },
        { title: 'Even thickness', text: 'Thin spots tear and thick spots stay flat. Roll evenly to about 5 mm.' },
        { title: 'Keep them soft', text: 'Stacked in a clean towel they steam each other and stay pliable for half an hour.' },
        { title: 'Head start', text: 'The dough can rise slowly in the fridge overnight. Take it out an hour before shaping.' }
      ]
    },

    /* ---------------------------------------------------------------- */
    {
      id: 'spiced-chicken',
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
      intro: 'Two-minute spicy mayo for the chicken.',
      ingredients: [
        { key: 'mayonnaise', qty: 1, unit: 'dl' },
        { key: 'sriracha', qty: [1, 2], unit: 'tbsp', name: 'sriracha or chili paste' },
        { key: 'lemon', qty: 0.25, unit: '' }
      ],
      steps: [
        { id: 'mix', title: 'Stir chili mayo', text: 'Stir {mayonnaise} with {sriracha} and a squeeze of {lemon}. Taste and add more chili if you like.', equipment: 'board', duration: 2, hands: 'full', holds: 240 }
      ],
      notes: [
        { title: 'Balance', text: 'A little acid stops it tasting flat and heavy. Lemon or lime both work.' }
      ]
    }
  ]
};
