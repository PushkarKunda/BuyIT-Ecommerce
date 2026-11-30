import {
  CookingPot,
  Dumbbell,
  Footprints,
  Gem,
  Laptop,
  ShoppingBasket,
  Shirt,
  Sofa,
  Sparkles,
  Watch,
} from "lucide-react";

const ICONS = {
  electronics: Laptop,
  fashion: Shirt,
  footwear: Footprints,
  beauty: Sparkles,
  "home-kitchen": CookingPot,
  furniture: Sofa,
  sports: Dumbbell,
  watches: Watch,
  accessories: Gem,
  grocery: ShoppingBasket,
};

function CategoryIcon({ slug, size = 18, className, strokeWidth = 1.7 }) {
  const Icon = ICONS[slug] || ShoppingBasket;
  return <Icon size={size} className={className} strokeWidth={strokeWidth} />;
}

export default CategoryIcon;
