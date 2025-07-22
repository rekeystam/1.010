import { Home, Shirt, Sparkles, User } from "lucide-react";

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50">
      <div className="grid grid-cols-4 py-2">
        <a href="#" className="flex flex-col items-center py-2 text-fashion-gold">
          <Home className="h-5 w-5 mb-1" />
          <span className="text-xs font-medium">Home</span>
        </a>
        <a href="#" className="flex flex-col items-center py-2 text-neutral-gray hover:text-fashion-gold transition-colors">
          <Shirt className="h-5 w-5 mb-1" />
          <span className="text-xs font-medium">Wardrobe</span>
        </a>
        <a href="#" className="flex flex-col items-center py-2 text-neutral-gray hover:text-fashion-gold transition-colors">
          <Sparkles className="h-5 w-5 mb-1" />
          <span className="text-xs font-medium">Outfits</span>
        </a>
        <a href="#" className="flex flex-col items-center py-2 text-neutral-gray hover:text-fashion-gold transition-colors">
          <User className="h-5 w-5 mb-1" />
          <span className="text-xs font-medium">Profile</span>
        </a>
      </div>
    </nav>
  );
}
