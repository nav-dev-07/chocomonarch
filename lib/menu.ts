/** Prices in AED, from the café's online menu. A pair is the "from–to" range it lists. */
export type Price = number | [number, number];
export type Item = { id: string; name: string; note?: string; price: Price };
export type Group = { id: string; name: string; items: Item[] };

const slug = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const i = (name: string, price: Price, note?: string): Item => ({ id: slug(name), name, price, note });
const group = (name: string, items: Item[]): Group => ({ id: slug(name), name, items });

export const menu: Group[] = [
  group("Crêpes", [
    i("Crêpe Monarch", [35, 45], "Kiwi, strawberry, pineapple and banana"),
    i("Crêpe Fettuccini", [30, 40], "Cut like fettuccini, with ice cream and three melted chocolates"),
    i("Crêpe Chocolate", [18, 28], "The classic, with three melted chocolates"),
    i("Sushi Roller", [30, 40], "Kiwi, strawberry, cream cheese and chocolate"),
    i("Crêpe Brownie", [30, 40], "Filled with the signature brownie"),
    i("Crêpe Lotus Biscoff", [30, 40]),
    i("Crêpe Strawberry", [30, 40]),
    i("Crêpe Oreo", [25, 35]),
    i("Crêpe Digestive", [25, 35], "Crushed digestive biscuits"),
    i("Crêpe Mallow", [20, 30], "Marshmallow filling"),
    i("Crêpe Crispy", [20, 30], "Ice cream and crispy rice"),
    i("Cream Cheese Pouch Crêpe", [20, 30], "Cream cheese, banana, apple and cinnamon"),
    i("Banana Wrap Roll", [20, 30]),
  ]),
  group("Waffles and pancakes", [
    i("Waffle Monarch", 40, "Fresh fruit and three chocolates"),
    i("Choco Waffle", 25),
    i("Monarch Pancake", [35, 45], "Fresh fruit"),
    i("Chocolate Pancake", [20, 30]),
    i("French Toast", 30, "Wholemeal bread in caramel milk, fried in butter, with ice cream"),
  ]),
  group("Cakes and bowls", [
    i("Monarch Brownies", [35, 45], "Signature brownies, ice cream on the side"),
    i("Choco Lava", 40),
    i("Molten Chocolate", 40, "Dark chocolate molten cake, ice cream on the side"),
    i("Biscuit Layered Cake", [30, 40]),
    i("Monarch Cream Puff Pyramid", [30, 40]),
    i("Brownie Bowl", [25, 35]),
    i("Monarch Fruit Platter", 35),
    i("Ice Cream Bowl", 20),
    i("Crispy Ice Cream Bowl", 20),
  ]),
  group("Savoury", [
    i("Peri Peri Mince", 25, "Lamb mince and cheddar on a pancake, waffle or crêpe, with fries"),
    i("Smoked Cocktail", 25, "Smoked chicken cocktail on a pancake, waffle or crêpe, with fries"),
    i("Creamy Chicken", 25, "Shredded chicken on a pancake, waffle or crêpe, with fries"),
    i("Eggy Waffle", 20, "Egg, tomato and cheddar, with fries"),
    i("Crêpe Egg Wrap", 20, "Egg, tomato and cheddar, with fries"),
    i("Streaky Egg Pancake", 20, "Egg, tomato and cheddar, with fries"),
  ]),
  group("Hot chocolate", [
    i("Monarch Hot Chocolate", 25, "Belgian dark chocolate"),
    i("Sweet Hot Chocolate", 25, "Belgian milk chocolate"),
    i("White Hot Chocolate", 25, "Belgian white chocolate"),
    i("Dark Mochaccino", 25, "With a shot of coffee"),
    i("Milk Mochaccino", 25, "With a shot of coffee"),
    i("White Mochaccino", 25, "With a shot of coffee"),
  ]),
  group("Coffee and tea", [
    i("Espresso", 10),
    i("Double Espresso", 15),
    i("Cappuccino", 15),
    i("Café Latte", 15),
    i("Café Americano", 15),
    i("Turkish Coffee", 15),
    i("Spice Latte", 20),
    i("Caramel Macchiato", 20),
    i("Iced Café Latte", 15),
    i("Iced Cappuccino", 15),
    i("Iced Café Americano", 15),
    i("Mocha Frappuccino", 20),
    i("White Mocha Frappuccino", 20),
    i("Caramel Frappuccino", 20),
    i("Tea with Milk", 10),
    i("Tea or Flavoured Tea", 10),
    i("Tea Latte", 10),
    i("Iced Tea", 10),
  ]),
  group("Shakes and smoothies", [
    i("Monster Milk Shake", 35),
    i("Kit Kat Milk Shake", 25),
    i("Oreo Milk Shake", 25),
    i("Strawberry Milk Shake", 25),
    i("Banana Milk Shake", 25),
    i("Mango Berry Smoothie", 25, "Made with yoghurt"),
    i("Raspberry Smoothie", 25, "Made with yoghurt"),
    i("Raspberry Peach Smoothie", 25, "Made with yoghurt"),
    i("Strawberry Banana Smoothie", 25, "Made with yoghurt"),
    i("Strawberry Smoothie", 25, "Made with yoghurt"),
    i("Blackberry Smoothie", 25, "Made with yoghurt"),
    i("Banana Smoothie", 25, "Made with yoghurt"),
  ]),
  group("Juices and cold drinks", [
    i("Mix Fruits Juice", 25, "Carrot, orange, apple and pineapple"),
    i("Pineapple Juice", 20),
    i("Lemon and Mint", 20),
    i("Carrot Juice", 20),
    i("Orange Juice", 20),
    i("Bubble Gum Soda Cooler", 10),
    i("Blue Lagoon Soda Cooler", 10),
    i("Basil Leaf Soda Cooler", 10),
    i("Soft Drink", 10),
    i("Sparkling Water", 15),
    i("Mineral Water", 5),
  ]),
];

export const itemsById = new Map(menu.flatMap((g) => g.items).map((it) => [it.id, it]));

/** The café's own best-seller list. */
export const bestSellers = [
  "waffle-monarch",
  "crepe-monarch",
  "monarch-brownies",
  "choco-lava",
  "crepe-brownie",
  "monarch-pancake",
  "kit-kat-milk-shake",
  "spice-latte",
].map((id) => itemsById.get(id)!);

export const low = (p: Price) => (typeof p === "number" ? p : p[0]);
export const high = (p: Price) => (typeof p === "number" ? p : p[1]);
export const priceText = (p: Price) => (typeof p === "number" ? `AED ${p}` : `AED ${p[0]}–${p[1]}`);
