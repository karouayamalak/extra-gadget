import { Link } from "@tanstack/react-router";
import { Heart, Search, Repeat2, Star, Crown } from "lucide-react";
import { useWishlist } from "@/lib/store";
import { useAuth } from "@/lib/auth-store";
import { cn, formatPrice } from "@/lib/utils";

function ProductCard({ product }) {
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const wished = has(product.id);

  const isFidele = user?.clientType === "fidele";
  const activePrice = isFidele && product.fidelPrice ? product.fidelPrice : product.price;
  const showFidelBadge = isFidele && product.fidelPrice && product.fidelPrice < product.price;

  return (
    <div className="group relative bg-card rounded-2xl border p-4 hover:shadow-xl transition-all">
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
        {product.badges?.map((b) => (
          <span
            key={b}
            className={cn(
              "text-[10px] font-bold text-white px-2.5 py-1 rounded-full",
              b === "Sale" ? "bg-primary" : "bg-foreground",
            )}
          >
            {b}
          </span>
        ))}
        {showFidelBadge && (
          <span className="text-[10px] font-bold text-white px-2.5 py-1 rounded-full bg-amber-500 flex items-center gap-1">
            <Crown className="w-2.5 h-2.5" />
            Fidèle
          </span>
        )}
      </div>
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition">
        <button
          onClick={() => toggle(product.id)}
          className={cn(
            "w-9 h-9 rounded-full bg-background border flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition",
            wished && "bg-primary text-primary-foreground",
          )}
        >
          <Heart className="w-4 h-4" fill={wished ? "currentColor" : "none"} />
        </button>
        <button className="w-9 h-9 rounded-full bg-background border flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition">
          <Repeat2 className="w-4 h-4" />
        </button>
        <Link
          to="/product/$id"
          params={{ id: product.id }}
          className="w-9 h-9 rounded-full bg-background border flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition"
        >
          <Search className="w-4 h-4" />
        </Link>
      </div>
      <Link to="/product/$id" params={{ id: product.id }} className="block">
        <div className="aspect-square flex items-center justify-center mb-3 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        {product.salePercent && (
          <div className="relative overflow-hidden h-6 mb-2 rounded-md bg-foreground text-background">
            <div className="absolute inset-0 flex items-center whitespace-nowrap text-[10px] font-bold animate-[scroll_15s_linear_infinite]">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="px-3">
                  · HOT SALE {product.salePercent}% OFF
                </span>
              ))}
            </div>
          </div>
        )}
        <h3 className="font-semibold text-foreground hover:text-primary transition">
          {product.name}
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {typeof product.category === "object" ? product.category.name : product.category}
        </p>
        <div className="flex items-center gap-0.5 mt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={cn(
                "w-3 h-3",
                i < Math.floor(product.rating) ? "fill-star text-star" : "text-muted-foreground/30",
              )}
            />
          ))}
        </div>
        <div className="mt-2 flex items-baseline gap-2 flex-wrap">
          {showFidelBadge ? (
            <>
              <span className="text-sm text-muted-foreground line-through">
                {formatPrice(product.price)}
              </span>
              <span className="text-lg font-bold text-amber-600">{formatPrice(activePrice)}</span>
            </>
          ) : (
            <>
              {product.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span className="text-lg font-bold text-foreground">{formatPrice(activePrice)}</span>
            </>
          )}
        </div>
      </Link>
      <style>{`@keyframes scroll { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
    </div>
  );
}
export { ProductCard as default };
