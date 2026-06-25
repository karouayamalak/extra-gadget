import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Minus,
  Plus,
  X,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Check,
} from "lucide-react";
import { useCart } from "@/lib/store";
import { useAuth } from "@/lib/auth-store";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api/client";
import { formatPrice } from "@/lib/utils";
const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Cart — Xtra Gadgets" },
      { name: "description", content: "Your shopping cart." },
    ],
  }),
  component: Cart,
});
function Cart() {
  const { items, remove, setQty, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState(user?.name || "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingRates, setShippingRates] = useState([]);
  const [selectedWilayaId, setSelectedWilayaId] = useState("");
  const [selectedWilayaName, setSelectedWilayaName] = useState("");

  const subtotal = items.reduce((a, b) => a + b.product.price * b.qty, 0);

  useEffect(() => {
    async function loadRates() {
      try {
        const rates = await apiClient.get("/shipping");
        setShippingRates(rates);
        if (rates.length > 0) {
          const bejaia = rates.find((r) => r.wilayaCode === "06") || rates[0];
          setSelectedWilayaId(bejaia._id);
          setSelectedWilayaName(bejaia.name);
        }
      } catch (err) {
        console.error("Failed to load shipping rates:", err);
      }
    }
    loadRates();
  }, []);

  const activeRateObj = shippingRates.find((r) => r._id === selectedWilayaId);
  const shipping = activeRateObj ? activeRateObj.shippingCost : 0;
  const tax = 0;
  const total = subtotal + shipping;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    if (!user) {
      setError("Please log in to place an order.");
      return;
    }
    if (!fullName || !address || !city || !selectedWilayaId || !phone) {
      setError("Please fill out all shipping details.");
      return;
    }
    setLoading(true);
    try {
      const orderItems = items.map((item) => ({
        product: item.product._id || "507f1f77bcf86cd799439011",
        name: item.product.name,
        image: item.product.image,
        price: item.product.price,
        quantity: item.qty,
      }));
      const orderData = {
        items: orderItems,
        shippingAddress: {
          fullName,
          address,
          city,
          wilaya: selectedWilayaName,
          country: "Algeria",
          postalCode: "N/A",
          phone,
        },
        paymentMethod: "Cash on Delivery",
        subtotal,
        shipping,
        tax,
        total,
      };
      await apiClient.post("/orders", orderData);
      clear();
      navigate({ to: "/orders" });
    } catch (err) {
      setError(err.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="bg-accent/40 rounded-2xl px-6 py-8 mb-8">
        <h1 className="text-3xl font-bold">{isCheckingOut ? "Checkout" : "Cart"}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          <Link to="/" className="hover:text-primary transition">
            Home
          </Link>{" "}
          ›{" "}
          {isCheckingOut ? (
            <>
              <button
                onClick={() => setIsCheckingOut(false)}
                className="hover:text-primary transition"
              >
                Cart
              </button>{" "}
              › Checkout
            </>
          ) : (
            "Cart"
          )}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 bg-card border rounded-2xl">
          <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground/40" />
          <p className="mt-4 text-muted-foreground font-medium">Your cart is empty.</p>
          <Link
            to="/shop"
            className="mt-6 inline-block bg-primary text-primary-foreground rounded-full px-6 py-3 text-sm font-medium hover:opacity-95 shadow-md shadow-primary/10"
          >
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">
          {}
          <div className="space-y-4">
            {isCheckingOut ? (
              <div className="bg-card border rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b pb-4">
                  <h3 className="text-lg font-bold text-navy">Shipping Details</h3>
                  <button
                    onClick={() => setIsCheckingOut(false)}
                    className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 font-medium transition cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back to Cart
                  </button>
                </div>

                {error && (
                  <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm px-4 py-3 rounded-xl flex items-center gap-2.5">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {!user ? (
                  <div className="text-center py-6 border border-dashed rounded-2xl bg-accent/10">
                    <p className="text-sm text-muted-foreground font-medium">
                      You must be signed in to complete checkout.
                    </p>
                    <Link
                      to="/login"
                      className="mt-4 inline-block bg-primary text-primary-foreground text-xs font-semibold px-5 py-2.5 rounded-full hover:opacity-95"
                    >
                      Sign In Now
                    </Link>
                  </div>
                ) : (
                  <form
                    onSubmit={handlePlaceOrder}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                        Full Name (Nom & Prénom) *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                        Street Address (Adresse) *
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                        placeholder="Rue de la Liberté, No. 12"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                        Wilaya (Province) *
                      </label>
                      <select
                        required
                        value={selectedWilayaId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setSelectedWilayaId(id);
                          const rate = shippingRates.find((r) => r._id === id);
                          if (rate) setSelectedWilayaName(rate.name);
                        }}
                        className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition cursor-pointer"
                      >
                        {shippingRates.map((r) => (
                          <option key={r._id} value={r._id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                        Commune (City/Town) *
                      </label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                        placeholder="Béjaïa"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                        Phone Number (Téléphone) *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                        placeholder="0555 12 34 56"
                      />
                    </div>

                    <button type="submit" className="hidden" id="submit-order-form" />
                  </form>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {items.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="bg-card border rounded-2xl p-4 flex items-center gap-4 hover:shadow-md transition"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-20 h-20 object-contain bg-muted/30 p-1 rounded-xl"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to="/product/$id"
                        params={{ id: product.id }}
                        className="font-semibold text-navy hover:text-primary transition truncate block"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">
                        {typeof product.category === "object"
                          ? product.category.name
                          : product.category}
                      </p>
                      <p className="text-sm font-semibold mt-1 text-primary">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                    <div className="flex items-center border rounded-full bg-muted/30">
                      <button
                        onClick={() => setQty(product.id, qty - 1)}
                        className="p-2 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{qty}</span>
                      <button
                        onClick={() => setQty(product.id, qty + 1)}
                        className="p-2 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-bold w-20 text-right text-navy">
                      {formatPrice(product.price * qty)}
                    </p>
                    <button
                      onClick={() => remove(product.id)}
                      className="p-2 text-muted-foreground hover:text-destructive transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={clear}
                    className="text-sm text-muted-foreground hover:text-destructive transition cursor-pointer"
                  >
                    Clear cart
                  </button>
                  <Link to="/shop" className="text-sm font-medium text-primary hover:underline">
                    Add more items
                  </Link>
                </div>
              </div>
            )}
          </div>

          {}
          <aside className="bg-card border rounded-2xl p-6 shadow-sm sticky top-28 space-y-6">
            <h3 className="font-bold text-lg text-navy border-b pb-3">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium text-navy">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Shipping (
                  {selectedWilayaName
                    ? selectedWilayaName.split(" - ")[1]
                    : "Calculated at checkout"}
                  )
                </span>
                <span className="font-medium text-navy">
                  {shipping === 0 && selectedWilayaId ? (
                    <span className="text-primary font-semibold">Free</span>
                  ) : (
                    formatPrice(shipping)
                  )}
                </span>
              </div>
              <div className="flex justify-between pt-4 border-t font-extrabold text-base text-navy">
                <span>Total</span>
                <span className="text-primary">{formatPrice(total)}</span>
              </div>
            </div>

            {isCheckingOut ? (
              user ? (
                <button
                  onClick={() => document.getElementById("submit-order-form")?.click()}
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary/95 text-primary-foreground rounded-full py-3.5 text-sm font-bold shadow-md shadow-primary/20 hover:shadow-primary/25 cursor-pointer disabled:opacity-75 transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      Confirm Order (Cash on Delivery)
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="w-full bg-primary text-primary-foreground text-center rounded-full py-3.5 text-sm font-bold shadow-md hover:opacity-95 transition block"
                >
                  Log In to Checkout
                </Link>
              )
            ) : (
              <button
                onClick={() => setIsCheckingOut(true)}
                className="w-full bg-primary hover:bg-primary/95 text-primary-foreground rounded-full py-3.5 text-sm font-bold shadow-md shadow-primary/20 hover:shadow-primary/25 cursor-pointer transition flex items-center justify-center gap-2"
              >
                Proceed to checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <div className="text-[11px] text-muted-foreground text-center flex items-center justify-center gap-1.5 border-t pt-4">
              <Check className="w-3.5 h-3.5 text-primary shrink-0" />
              Secure SSL 256-bit checkout encryption
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
export { Route };
