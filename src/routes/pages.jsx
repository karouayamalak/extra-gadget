import { createFileRoute, Link } from "@tanstack/react-router";
const Route = createFileRoute("/pages")({
  head: () => ({
    meta: [
      { title: "Pages — Xtra Gadgets" },
      { name: "description", content: "About, contact, FAQ and more." },
    ],
  }),
  component: Pages,
});
const pages = [
  { title: "About Us", desc: "Learn about Xtra Gadgets, our mission and team." },
  { title: "Contact", desc: "Get in touch with our support team 24/7." },
  { title: "FAQ", desc: "Frequently asked questions about orders, shipping and returns." },
  { title: "Privacy Policy", desc: "How we handle your data and protect your privacy." },
  { title: "Refund Policy", desc: "Our 14-day no-questions-asked refund policy." },
  { title: "Our Blog", desc: "Latest news, reviews and gadget guides." },
];
function Pages() {
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="bg-accent/40 rounded-2xl px-6 py-8 mb-10">
        <h1 className="text-3xl font-bold">Pages</h1>
        <p className="text-sm text-muted-foreground mt-1">Home › Pages</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {pages.map((p) => (
          <Link
            key={p.title}
            to="/"
            className="bg-card border rounded-2xl p-6 hover:shadow-xl hover:border-primary transition"
          >
            <h3 className="font-semibold text-lg group-hover:text-primary">{p.title}</h3>
            <p className="text-sm text-muted-foreground mt-2">{p.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
export { Route };
