// Flavor groups. Keys are saved in notes as "group" or "group.item", so rename labels freely but keep the keys.
const FLAVORS = {
  citrus:   ['Citrus', ['Lemon', 'Lime', 'Grapefruit', 'Orange peel']],
  orchard:  ['Apple and pear', ['Green apple', 'Yellow apple', 'Pear', 'Quince']],
  stone:    ['Stone fruit', ['Peach', 'Apricot', 'Nectarine']],
  tropical: ['Tropical fruit', ['Pineapple', 'Mango', 'Passion fruit', 'Lychee', 'Melon', 'Banana']],
  red:      ['Red fruit', ['Strawberry', 'Raspberry', 'Red cherry', 'Cranberry', 'Red plum', 'Pomegranate']],
  black:    ['Black fruit', ['Blackberry', 'Blackcurrant', 'Black cherry', 'Blueberry', 'Black plum']],
  dried:    ['Dried and cooked fruit', ['Raisin', 'Fig', 'Prune', 'Jam']],
  floral:   ['Flowers', ['Rose', 'Violet', 'Orange blossom', 'Honeysuckle', 'Elderflower']],
  green:    ['Green and herbal', ['Cut grass', 'Bell pepper', 'Mint', 'Eucalyptus', 'Dried herbs', 'Olive']],
  spice:    ['Spice', ['Black pepper', 'White pepper', 'Cinnamon', 'Clove', 'Licorice', 'Ginger']],
  oak:      ['Oak and toast', ['Vanilla', 'Toast', 'Smoke', 'Coconut', 'Cedar', 'Coffee', 'Chocolate']],
  creamy:   ['Cream and bread', ['Butter', 'Cream', 'Brioche', 'Yeast']],
  sweet:    ['Honey and nuts', ['Honey', 'Caramel', 'Almond', 'Hazelnut', 'Beeswax']],
  mineral:  ['Mineral', ['Wet stone', 'Chalk', 'Sea salt', 'Flint', 'Petrol']],
  earth:    ['Earth and savory', ['Mushroom', 'Forest floor', 'Leather', 'Tobacco', 'Game', 'Tar']],
};

// id | name | type | body 1-5 | color | sweetness | acidity | tannin (0 = none) | typical flavors | famous from | serve | eat with
const ROWS = `
muscadet|Muscadet|white|1.0|#efe9b5|1|5|0|citrus.Lemon,orchard.Green apple,mineral.Sea salt,creamy.Yeast|Loire Valley, France|7–10°C / 45–50°F|Oysters, mussels, white fish
vinho-verde|Vinho Verde|white|1.1|#edecc0|1|5|0|citrus.Lime,orchard.Green apple,tropical.Melon,mineral.Wet stone|Minho, Portugal|6–8°C / 43–46°F|Salads, shellfish, sushi
pinot-grigio|Pinot Grigio|white|1.3|#efe6ae|1|4|0|citrus.Lemon,orchard.Pear,orchard.Green apple,sweet.Almond|Northeast Italy|7–10°C / 45–50°F|Light pasta, seafood, salads
albarino|Albariño|white|1.6|#ece29a|1|5|0|citrus.Grapefruit,stone.Peach,mineral.Sea salt,floral.Honeysuckle|Rías Baixas, Spain|7–10°C / 45–50°F|Grilled fish, ceviche, octopus
riesling-dry|Riesling (dry)|white|1.7|#eee69a|1|5|0|citrus.Lime,orchard.Green apple,stone.Peach,mineral.Petrol|Germany, Alsace, Australia|7–10°C / 45–50°F|Pork, sushi, Thai food
riesling-sweet|Riesling (off-dry)|white|1.8|#ecdd86|3|5|0|stone.Apricot,citrus.Lime,sweet.Honey,mineral.Petrol|Mosel, Germany|6–9°C / 43–48°F|Spicy curries, duck, blue cheese
gruner|Grüner Veltliner|white|1.9|#e9e5a4|1|5|0|citrus.Lime,orchard.Green apple,spice.White pepper,green|Austria|7–10°C / 45–50°F|Schnitzel, asparagus, salads
sauvignon-blanc|Sauvignon Blanc|white|2.0|#ebe8a6|1|5|0|citrus.Grapefruit,tropical.Passion fruit,green.Cut grass,green.Bell pepper|Loire, France and Marlborough, New Zealand|7–10°C / 45–50°F|Goat cheese, herbs, green vegetables
vermentino|Vermentino|white|2.3|#e9dd8e|1|4|0|citrus.Lime,orchard.Pear,green.Dried herbs,sweet.Almond|Sardinia and Liguria, Italy|8–10°C / 46–50°F|Pesto, grilled fish, olives
soave|Garganega (Soave)|white|2.4|#e9d987|1|4|0|citrus.Lemon,stone.Peach,sweet.Almond,tropical.Melon|Veneto, Italy|8–11°C / 46–52°F|Risotto, chicken, seafood pasta
chenin-blanc|Chenin Blanc|white|2.7|#e7d27a|1|5|0|orchard.Quince,orchard.Yellow apple,sweet.Honey,floral.Honeysuckle|Loire, France and South Africa|8–11°C / 46–52°F|Roast chicken, pork, soft cheese
chablis|Chardonnay (unoaked)|white|3.0|#e8d987|1|4|0|citrus.Lemon,orchard.Yellow apple,mineral.Chalk,orchard.Pear|Chablis, France|9–12°C / 48–54°F|Oysters, chicken, creamy cheese
semillon|Sémillon|white|3.4|#e3c866|1|3|0|citrus.Lemon,orchard.Yellow apple,sweet.Beeswax,sweet.Honey|Bordeaux, France and Hunter Valley, Australia|9–12°C / 48–54°F|Rich fish, chicken, crab
gewurztraminer|Gewürztraminer|white|3.8|#e6c25c|2|2|0|tropical.Lychee,floral.Rose,spice.Ginger,tropical.Pineapple|Alsace, France|8–11°C / 46–52°F|Moroccan and Indian food, Munster cheese
viognier|Viognier|white|4.2|#e3bd54|1|2|0|stone.Apricot,stone.Peach,floral.Honeysuckle,creamy.Cream|Northern Rhône, France|10–13°C / 50–55°F|Lobster, mild curry, roast pork
chardonnay-oaked|Chardonnay (oaked)|white|4.7|#dfb145|1|3|0|tropical.Pineapple,orchard.Yellow apple,oak.Vanilla,creamy.Butter|Burgundy, France and California|11–13°C / 52–55°F|Lobster, creamy pasta, roast chicken
gamay|Gamay (Beaujolais)|red|1.4|#a8244f|1|4|1|red.Raspberry,red.Red cherry,floral.Violet,tropical.Banana|Beaujolais, France|12–14°C / 54–57°F|Charcuterie, roast chicken, picnics
pinot-noir|Pinot Noir|red|1.7|#a02742|1|4|2|red.Red cherry,red.Raspberry,earth.Mushroom,spice.Clove|Burgundy, France and Oregon|13–16°C / 55–60°F|Duck, salmon, mushrooms
barbera|Barbera|red|2.5|#8b1d40|1|5|2|red.Red cherry,black.Blackberry,green.Dried herbs,spice.Licorice|Piedmont, Italy|14–16°C / 57–61°F|Tomato pasta, pizza, salami
sangiovese|Sangiovese (Chianti)|red|2.8|#8e2433|1|5|4|red.Red cherry,red.Red plum,green.Dried herbs,earth.Leather|Tuscany, Italy|15–18°C / 59–64°F|Tomato sauce, steak, pecorino
grenache|Grenache / Garnacha|red|2.9|#96283a|1|3|2|red.Strawberry,red.Raspberry,spice.White pepper,green.Dried herbs|Southern Rhône, France and Spain|15–17°C / 59–63°F|Roast lamb, stews, barbecue
cabernet-franc|Cabernet Franc|red|3.0|#85203a|1|4|3|red.Raspberry,green.Bell pepper,floral.Violet,earth.Tobacco|Loire and Bordeaux, France|14–17°C / 57–63°F|Roast pork, lentils, goat cheese
tempranillo|Tempranillo (Rioja)|red|3.3|#7f1f33|1|3|4|red.Red cherry,dried.Fig,earth.Tobacco,oak.Vanilla|Rioja, Spain|15–18°C / 59–64°F|Lamb, chorizo, manchego
carmenere|Carménère|red|3.4|#701b37|1|3|3|black.Black plum,green.Bell pepper,spice.Black pepper,oak.Chocolate|Chile|15–18°C / 59–64°F|Grilled meat, peppers, empanadas
merlot|Merlot|red|3.5|#741a34|1|3|3|black.Black plum,black.Black cherry,oak.Chocolate,oak.Vanilla|Bordeaux, France|15–18°C / 59–64°F|Roast beef, burgers, mushrooms
montepulciano|Montepulciano|red|3.6|#661a36|1|3|3|red.Red plum,black.Blackberry,green.Dried herbs,oak.Smoke|Abruzzo, Italy|15–18°C / 59–64°F|Pizza, sausages, barbecue
zinfandel|Zinfandel|red|3.8|#75203a|1|3|3|black.Blackberry,dried.Jam,spice.Black pepper,red.Strawberry|California|15–18°C / 59–64°F|Ribs, burgers, spicy sausage
nebbiolo|Nebbiolo (Barolo)|red|4.0|#93333a|1|5|5|red.Red cherry,floral.Rose,earth.Tar,spice.Licorice|Piedmont, Italy|16–18°C / 61–64°F|Truffles, braised beef, aged cheese
malbec|Malbec|red|4.2|#56153c|1|3|3|black.Black plum,black.Blueberry,floral.Violet,oak.Chocolate|Mendoza, Argentina and Cahors, France|15–18°C / 59–64°F|Steak, grilled vegetables, blue cheese
syrah|Syrah / Shiraz|red|4.5|#4c1435|1|3|4|black.Blackberry,spice.Black pepper,earth.Game,green.Olive|Rhône, France and Barossa, Australia|16–18°C / 61–64°F|Lamb, smoked meat, stews
mourvedre|Mourvèdre / Monastrell|red|4.6|#481530|1|3|5|black.Blackberry,earth.Game,spice.Black pepper,green.Dried herbs|Bandol, France and Jumilla, Spain|16–18°C / 61–64°F|Braised meat, game, hard cheese
cabernet-sauvignon|Cabernet Sauvignon|red|4.8|#4f142e|1|4|5|black.Blackcurrant,black.Black cherry,oak.Cedar,green.Mint|Bordeaux, France and Napa, California|16–18°C / 61–64°F|Steak, lamb, aged cheddar
---
picpoul|Picpoul|white|1.2|#eee9b0|1|5|0|citrus.Lemon,orchard.Green apple,mineral.Sea salt|Languedoc, France|7–10°C / 45–50°F|Oysters, fried fish
assyrtiko|Assyrtiko|white|2.2|#e9df94|1|5|0|citrus.Lemon,mineral.Sea salt,mineral.Flint,citrus.Lime|Santorini, Greece|8–10°C / 46–50°F|Grilled octopus, feta, fish
verdejo|Verdejo|white|2.1|#eae296|1|4|0|citrus.Lime,tropical.Melon,green.Cut grass,sweet.Almond|Rueda, Spain|7–10°C / 45–50°F|Tapas, fish tacos, salads
pinot-blanc|Pinot Blanc|white|2.2|#ebe09a|1|4|0|orchard.Yellow apple,stone.Peach,sweet.Almond|Alsace, France|8–10°C / 46–50°F|Quiche, soft cheese, chicken
torrontes|Torrontés|white|2.0|#ebe19c|1|3|0|floral.Rose,stone.Peach,citrus.Lemon,floral.Orange blossom|Argentina|7–10°C / 45–50°F|Spicy food, ceviche
fiano|Fiano|white|3.1|#e4cd70|1|4|0|orchard.Pear,sweet.Hazelnut,sweet.Honey,citrus.Orange peel|Campania, Italy|9–12°C / 48–54°F|Seafood pasta, roast chicken
furmint|Furmint (dry)|white|3.0|#e4d078|1|5|0|orchard.Quince,orchard.Pear,mineral.Wet stone,sweet.Honey|Tokaj, Hungary|9–12°C / 48–54°F|Pork, sushi, smoked fish
marsanne|Marsanne / Roussanne|white|4.4|#dfb850|1|2|0|orchard.Pear,sweet.Beeswax,stone.Apricot,sweet.Almond|Rhône, France|11–13°C / 52–55°F|Lobster, roast chicken, rich fish
schiava|Schiava|red|1.1|#b5405a|1|3|1|red.Strawberry,red.Raspberry,floral.Rose|Alto Adige, Italy|12–14°C / 54–57°F|Cold cuts, light snacks
cinsault|Cinsault|red|1.6|#a83350|1|3|1|red.Strawberry,red.Red cherry,floral.Violet|Southern France|12–15°C / 54–59°F|Charcuterie, grilled chicken
dolcetto|Dolcetto|red|2.6|#741b43|1|3|3|black.Black plum,black.Blackberry,sweet.Almond,spice.Licorice|Piedmont, Italy|14–16°C / 57–61°F|Pizza, pasta, salami
valpolicella|Corvina (Valpolicella)|red|2.3|#972840|1|4|2|red.Red cherry,spice.Cinnamon,sweet.Almond|Veneto, Italy|13–16°C / 55–61°F|Pasta, roast chicken
amarone|Amarone|red|4.9|#581a2a|1|3|4|dried.Raisin,dried.Fig,black.Black cherry,oak.Chocolate|Veneto, Italy|16–18°C / 61–64°F|Braised beef, aged parmesan
blaufrankisch|Blaufränkisch|red|3.1|#6f1d42|1|4|3|black.Blackberry,red.Red cherry,spice.Black pepper|Austria|14–17°C / 57–63°F|Sausages, goulash
pinotage|Pinotage|red|4.1|#5c1833|1|3|4|black.Blackberry,oak.Smoke,oak.Coffee,black.Black plum|South Africa|15–18°C / 59–64°F|Barbecue, game
nero-davola|Nero d’Avola|red|4.0|#631a30|1|3|3|black.Black cherry,black.Black plum,earth.Tobacco,spice.Licorice|Sicily, Italy|15–18°C / 59–64°F|Beef stew, burgers
aglianico|Aglianico|red|4.7|#54182c|1|5|5|black.Black plum,earth.Leather,spice.Black pepper,oak.Smoke|Campania, Italy|16–18°C / 61–64°F|Steak, game, hard cheese
touriga|Touriga Nacional|red|4.7|#45133a|1|3|5|black.Blueberry,floral.Violet,black.Black plum,green.Mint|Douro, Portugal|16–18°C / 61–64°F|Roast lamb, steak
petite-sirah|Petite Sirah|red|4.9|#3b1034|1|3|5|black.Blueberry,black.Black plum,spice.Black pepper,oak.Chocolate|California|16–18°C / 61–64°F|Barbecue, beef
tannat|Tannat|red|5.0|#3f1030|1|3|5|black.Blackcurrant,black.Black plum,oak.Smoke,spice.Licorice|Madiran, France and Uruguay|16–18°C / 61–64°F|Steak, cassoulet
rose|Dry rosé (Provence)|rose|1.7|#f2b8a6|1|4|0|red.Strawberry,tropical.Melon,citrus.Grapefruit,floral.Rose|Provence, France|7–10°C / 45–50°F|Salads, grilled shrimp
tavel|Tavel rosé|rose|3.0|#dd7065|1|3|1|red.Strawberry,red.Raspberry,spice.White pepper|Rhône, France|9–12°C / 48–54°F|Grilled meat, paella
orange|Orange wine|orange|3.4|#d98a3a|1|4|3|citrus.Orange peel,stone.Apricot,sweet.Honey,sweet.Hazelnut|Georgia, Slovenia and Friuli, Italy|11–14°C / 52–57°F|Curry, fermented foods, hard cheese
prosecco|Prosecco|sparkling|1.2|#efe8b8|2|4|0|orchard.Pear,orchard.Green apple,tropical.Melon,floral.Honeysuckle|Veneto, Italy|6–8°C / 43–46°F|Prosciutto, light starters
cava|Cava|sparkling|1.6|#ebe0a0|1|4|0|citrus.Lemon,orchard.Yellow apple,sweet.Almond|Catalonia, Spain|6–8°C / 43–46°F|Tapas, fried food
champagne|Champagne|sparkling|2.3|#ead694|1|5|0|citrus.Lemon,orchard.Green apple,creamy.Brioche,sweet.Almond|Champagne, France|8–10°C / 46–50°F|Oysters, fried chicken, triple-cream cheese
lambrusco|Lambrusco|sparkling|2.4|#7f1f4a|2|4|2|red.Strawberry,black.Black cherry,floral.Violet|Emilia-Romagna, Italy|10–13°C / 50–55°F|Pizza, cured meats
moscato|Moscato d’Asti|sweet|1.0|#efe3a2|4|3|0|stone.Peach,floral.Orange blossom,citrus.Orange peel,sweet.Honey|Piedmont, Italy|5–8°C / 41–46°F|Fruit desserts, brunch
ice-wine|Ice wine|sweet|3.6|#dda33a|5|5|0|stone.Apricot,tropical.Pineapple,sweet.Honey|Canada and Germany|6–8°C / 43–46°F|Fruit tart, blue cheese
sauternes|Sauternes|sweet|4.6|#d9a02f|5|4|0|stone.Apricot,sweet.Honey,sweet.Caramel,spice.Ginger|Bordeaux, France|9–12°C / 48–54°F|Blue cheese, foie gras, crème brûlée
fino|Fino sherry|fortified|2.0|#eadf9e|1|2|0|sweet.Almond,creamy.Yeast,mineral.Sea salt|Jerez, Spain|7–9°C / 45–48°F|Olives, almonds, jamón
madeira|Madeira|fortified|4.3|#a8571f|3|5|1|sweet.Caramel,sweet.Hazelnut,citrus.Orange peel,dried.Raisin|Madeira, Portugal|13–16°C / 55–61°F|Nuts, hard cheese, caramel desserts
port|Ruby Port|fortified|5.0|#4a0f24|5|3|3|black.Blackberry,dried.Raisin,oak.Chocolate,spice.Cinnamon|Douro, Portugal|14–17°C / 57–63°F|Chocolate, blue cheese
`;
const [starterRows, libraryRows] = ROWS.split('---').map(s => s.trim().split('\n').map(line => {
  const [id, name, type, body, color, sweetness, acidity, tannin, flavors, from, serve, food] = line.split('|');
  return { id, name, type, body: +body, color, sweetness: +sweetness, acidity: +acidity, tannin: +tannin, flavors: flavors.split(','), from, serve, food };
}));
const STARTER = starterRows.map(w => w.id);
const LIBRARY = [...starterRows, ...libraryRows];
const TYPES = {
  white: ['White', '#e6cf74'], red: ['Red', '#7a1a35'], rose: ['Rosé', '#ec9f92'], orange: ['Orange', '#d98a3a'],
  sparkling: ['Sparkling', '#ead694'], sweet: ['Sweet', '#dda33a'], fortified: ['Fortified', '#8a3f1f'],
};
