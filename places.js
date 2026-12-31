// key | name | country | country code (ISO numeric) | longitude | latitude | climate in a few words
const PLACES = Object.fromEntries(`
nantes|Muscadet|France|250|-1.5|47.15|Cool and damp, close to the Atlantic
loire|Loire Valley|France|250|0.6|47.35|Cool river valley
sancerre|Sancerre, Loire Valley|France|250|2.84|47.33|Cool, on chalky hills
chablis|Chablis|France|250|3.8|47.81|Cold, on ancient seabed chalk
burgundy|Burgundy|France|250|4.85|47.05|Cool, with gentle slopes
beaujolais|Beaujolais|France|250|4.65|46.15|Mild, on granite hills
alsace|Alsace|France|250|7.35|48.1|Cool, sunny and dry behind mountains
champagne|Champagne|France|250|4.0|49.05|Cold, on deep chalk
bordeaux|Bordeaux|France|250|-0.55|44.85|Mild and damp, near the ocean
sauternes|Sauternes|France|250|-0.35|44.53|Misty autumns, sunny afternoons
cahors|Cahors|France|250|1.44|44.45|Warm days, cool nights
madiran|Madiran|France|250|-0.05|43.55|Warm, below the Pyrenees
nrhone|Northern Rhône|France|250|4.82|45.2|Mild, on steep windy slopes
srhone|Southern Rhône|France|250|4.85|44.1|Hot, dry and windy
tavel|Tavel, Southern Rhône|France|250|4.7|44.01|Hot, dry and windy
languedoc|Languedoc|France|250|3.4|43.45|Hot and sunny, by the sea
provence|Provence|France|250|6.0|43.5|Hot, dry and sunny
bandol|Bandol, Provence|France|250|5.75|43.14|Hot, cooled by the sea
neitaly|Northeast Italy|Italy|380|12.6|46.0|Cool, at the foot of the Alps
altoadige|Alto Adige|Italy|380|11.3|46.5|Alpine, with warm days
friuli|Friuli|Italy|380|13.5|45.95|Mild, between Alps and sea
soave|Soave, Veneto|Italy|380|11.25|45.42|Mild, on volcanic hills
valpolicella|Valpolicella, Veneto|Italy|380|10.9|45.53|Mild, near Lake Garda
prosecco|Prosecco hills, Veneto|Italy|380|12.2|45.9|Cool, on steep hills
piedmont|Piedmont|Italy|380|8.0|44.65|Foggy autumns, warm summers
liguria|Liguria|Italy|380|8.8|44.4|Mild, on seaside cliffs
emilia|Emilia-Romagna|Italy|380|10.9|44.65|Warm, flat plains
tuscany|Tuscany|Italy|380|11.3|43.45|Warm, with rolling hills
abruzzo|Abruzzo|Italy|380|14.0|42.3|Warm, between mountains and sea
campania|Campania|Italy|380|14.9|40.95|Warm, on high volcanic hills
sardinia|Sardinia|Italy|380|9.1|40.6|Hot, dry and breezy
sicily|Sicily|Italy|380|14.2|37.3|Hot, dry and sunny
riasbaixas|Rías Baixas|Spain|724|-8.7|42.4|Cool, green and rainy
rioja|Rioja|Spain|724|-2.5|42.45|Mild, sheltered by mountains
rueda|Rueda|Spain|724|-4.95|41.4|Hot days, cold nights
aragon|Aragón|Spain|724|-1.4|41.6|Dry and windy
penedes|Penedès|Spain|724|1.7|41.35|Mild Mediterranean
jumilla|Jumilla|Spain|724|-1.33|38.47|Hot and very dry
jerez|Jerez|Spain|724|-6.13|36.68|Hot, with sea breezes
minho|Minho|Portugal|620|-8.4|41.7|Cool, green and rainy
douro|Douro Valley|Portugal|620|-7.5|41.17|Hot, on steep terraces
madeira|Madeira|Portugal|620|-16.95|32.75|Warm island, on steep slopes
mosel|Mosel|Germany|276|6.95|49.95|Cold, on steep slate slopes
niederosterreich|Lower Austria|Austria|040|15.6|48.4|Warm days, cold nights
burgenland|Burgenland|Austria|040|16.5|47.6|Warm and sunny, by a lake
tokaj|Tokaj|Hungary|348|21.35|48.15|Misty autumns, volcanic soil
santorini|Santorini|Greece|300|25.43|36.4|Hot, dry volcanic island
kakheti|Kakheti|Georgia|268|45.7|41.8|Warm, below the Caucasus
brda|Goriška Brda|Slovenia|705|13.55|46.02|Mild, between Alps and sea
napa|Napa Valley, California|United States|840|-122.35|38.45|Hot days, foggy mornings
sonoma|Sonoma, California|United States|840|-122.8|38.5|Sunny, cooled by ocean fog
lodi|Lodi, California|United States|840|-121.27|38.13|Hot, with breezy evenings
oregon|Willamette Valley, Oregon|United States|840|-123.1|45.2|Cool, with rainy winters
niagara|Niagara, Ontario|Canada|124|-79.3|43.15|Freezing winters, by the lake
mendoza|Mendoza|Argentina|032|-68.9|-33.0|High, dry and sunny by the Andes
salta|Salta|Argentina|032|-65.98|-26.1|Among the highest vineyards on Earth
colchagua|Colchagua Valley|Chile|152|-71.3|-34.6|Warm, between the Andes and the sea
uruguay|Canelones|Uruguay|858|-56.25|-34.55|Mild and breezy
marlborough|Marlborough|New Zealand|554|173.85|-41.5|Cool, very sunny and windy
barossa|Barossa Valley|Australia|036|138.95|-34.55|Hot and dry
clare|Clare Valley|Australia|036|138.6|-33.83|Hot days, cool nights
hunter|Hunter Valley|Australia|036|151.3|-32.8|Hot and humid
stellenbosch|Stellenbosch|South Africa|710|18.86|-33.93|Warm, with ocean breezes
swartland|Swartland|South Africa|710|18.7|-33.35|Hot, dry and sunny
`.trim().split('\n').map(l => { const [key, name, country, code, lon, lat, climate] = l.split('|'); return [key, { name, country, code, lon: +lon, lat: +lat, climate }]; }));

const GROWN = Object.fromEntries(`
muscadet nantes
vinho-verde minho
pinot-grigio neitaly
albarino riasbaixas
riesling-dry mosel alsace clare
riesling-sweet mosel
gruner niederosterreich
sauvignon-blanc sancerre marlborough
vermentino sardinia liguria
soave soave
chenin-blanc loire swartland
chablis chablis
semillon bordeaux hunter
gewurztraminer alsace
viognier nrhone
chardonnay-oaked burgundy sonoma
gamay beaujolais
pinot-noir burgundy oregon
barbera piedmont
sangiovese tuscany
grenache srhone aragon
cabernet-franc loire bordeaux
tempranillo rioja
carmenere colchagua
merlot bordeaux
montepulciano abruzzo
zinfandel lodi
nebbiolo piedmont
malbec mendoza cahors
syrah nrhone barossa
mourvedre bandol jumilla
cabernet-sauvignon bordeaux napa
picpoul languedoc
assyrtiko santorini
verdejo rueda
pinot-blanc alsace
torrontes salta
fiano campania
furmint tokaj
marsanne nrhone
schiava altoadige
cinsault languedoc
dolcetto piedmont
valpolicella valpolicella
amarone valpolicella
blaufrankisch burgenland
pinotage stellenbosch
nero-davola sicily
aglianico campania
touriga douro
petite-sirah lodi
tannat madiran uruguay
rose provence
tavel tavel
orange kakheti brda friuli
prosecco prosecco
cava penedes
champagne champagne
lambrusco emilia
moscato piedmont
ice-wine niagara mosel
sauternes sauternes
fino jerez
madeira madeira
port douro
`.trim().split('\n').map(l => { const [id, ...keys] = l.split(' '); return [id, keys]; }));

// What each map frames: center longitude, center latitude, height in degrees
const VIEWS = {
  250: [2.4, 46.4, 11.5], 380: [12.4, 41.9, 12.4], 724: [-3.6, 40.1, 10.5], 620: [-7.6, 40, 8], 276: [10.3, 51.1, 9.5], '040': [13.4, 47.6, 5.4],
  348: [19.5, 47.1, 5.8], 300: [24.2, 38.2, 8.6], 268: [43.6, 42.1, 5.4], 705: [14.8, 46.1, 3.6], 840: [-97, 38.5, 32], 124: [-84, 48, 26],
  '032': [-64, -37.5, 38], 152: [-70, -37, 40], 858: [-56, -33, 7.5], 554: [172.5, -41, 15], '036': [134, -27, 38], 710: [24.7, -29, 17],
  madeira: [-12.5, 36.8, 13],
};
const viewOf = key => VIEWS[key] || VIEWS[PLACES[key].code];
