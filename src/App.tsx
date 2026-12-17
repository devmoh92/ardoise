import { useEffect, useMemo, useRef, useState } from "react";
import {
  Accessibility, Bike, CalendarCheck, Car, ChevronDown, Clock, CreditCard, Flame,
  Leaf, Mail, MapPin, Menu as MenuIcon, MessageCircle, Minus,
  Phone, Plus, Search, ShoppingBag, Sparkles, Star, Trash2, Truck, UtensilsCrossed, Wheat, X,
} from "lucide-react";
import heroImg from "./assets/0dd18628067fba07-image_20261217_102255.webp";
import pizzaImg from "./assets/5dcffb1806a72e37-image_20261217_102257.webp";
import pastaImg from "./assets/3cb887ca2d0831ee-image_20261217_102253.webp";
import tiramisuImg from "./assets/9cc10a65adea3301-image_20261217_102253_1.webp";

const PHONE_DISPLAY = "06 50 08 32 62";
const PHONE_LINK = "tel:+212650083262";
const WA = "https://wa.me/212650083262";
const ADDRESS = "26 avenue des Forces Armées Royales, Agadir 80000, Maroc ";
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=26+avenue+des+Forces+Arm%C3%A9es+Royales%2C+Agadir%2C+Maroc";

function localApi(action: string, args: Record<string, unknown>) {
  const collection = String(args.collection || "default");
  const key = `mon_restaurant_${collection}`;
  const readAll = (): Array<{ id: string; value: unknown; createdAt?: string }> => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };
  if (action === "records.list") {
    return { records: readAll() };
  }
  if (action === "records.create") {
    const items = readAll();
    const record = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      value: args.value,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify([record, ...items]));
    return record;
  }
  throw new Error("Action non supportée");
}

async function api(action: string, args: Record<string, unknown>) {
  try {
    const r = await fetch("actions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, args }),
    });
    if (r.status === 404) return localApi(action, args);
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || "Service indisponible");
    return j.data;
  } catch {
    return localApi(action, args);
  }
}

type Dish = {
  id: string; name: string; desc: string; price: number; cat: string;
  veg?: boolean; spicy?: boolean; popular?: boolean; badge?: string; img?: string;
};

const CATS = ["Tout", "Entrées", "Pizzas", "Pâtes", "Plats", "Salades", "Desserts", "Boissons"];

const MENU: Dish[] = [
  { id: "burrata", name: "Burrata di Puglia", desc: "Burrata crémeuse, tomates anciennes, basilic, focaccia grillée à l'huile d'olive.", price: 85, cat: "Entrées", veg: true, popular: true },
  { id: "bruschetta", name: "Bruschetta al Pomodoro", desc: "Pain au levain toasté, tomates marinées, ail confit, parmesan affiné.", price: 55, cat: "Entrées", veg: true },
  { id: "carpaccio", name: "Carpaccio de Bœuf", desc: "Fines tranches de bœuf, roquette, copeaux de parmesan, citron et câpres.", price: 95, cat: "Entrées" },
  { id: "margherita", name: "Pizza Margherita D.O.P.", desc: "Tomate San Marzano, mozzarella fior di latte, basilic frais, huile d'olive extra vierge.", price: 75, cat: "Pizzas", veg: true, popular: true },
  { id: "diavola", name: "Pizza Diavola", desc: "Spianata piquante, mozzarella, miel d'acacia, basilic — notre signature feu de bois.", price: 105, cat: "Pizzas", spicy: true, popular: true, badge: "Signature", img: pizzaImg },
  { id: "quattro", name: "Pizza Quattro Formaggi", desc: "Mozzarella, gorgonzola, parmesan, chèvre, noix torréfiées et roquette.", price: 110, cat: "Pizzas", veg: true },
  { id: "vegetariana", name: "Pizza Vegetariana", desc: "Légumes grillés du marché, mozzarella, pesto de basilic, olives taggiasche.", price: 90, cat: "Pizzas", veg: true },
  { id: "tagliatelle", name: "Tagliatelle al Ragù", desc: "Pâtes fraîches maison, ragù de bœuf mijoté 6 heures, parmesan 24 mois.", price: 115, cat: "Pâtes", popular: true },
  { id: "frutti", name: "Linguine ai Frutti di Mare", desc: "Crevettes, moules, calamars, tomate cerise, ail, persil et pointe de piment.", price: 145, cat: "Pâtes", spicy: true, popular: true, badge: "Signature", img: pastaImg },
  { id: "carbonara", name: "Spaghetti Carbonara", desc: "Guanciale croustillant, jaune d'œuf, pecorino romano, poivre noir concassé.", price: 105, cat: "Pâtes" },
  { id: "risotto", name: "Risotto ai Funghi", desc: "Riz carnaroli, champignons sauvages, crème de parmesan, huile de truffe.", price: 125, cat: "Plats", veg: true },
  { id: "saltimbocca", name: "Saltimbocca alla Romana", desc: "Escalope de veau, jambon cru, sauge, sauce au vin blanc, pommes grenaille.", price: 155, cat: "Plats" },
  { id: "branzino", name: "Loup Grillé Méditerranéen", desc: "Loup entier grillé, fenouil, citron confit, légumes du soleil — pêche d'Agadir.", price: 175, cat: "Plats", popular: true, badge: "Pêche du jour" },
  { id: "cesare", name: "Salade César Rituel", desc: "Poulet grillé, romaine croquante, parmesan, croûtons à l'ail, sauce maison.", price: 80, cat: "Salades" },
  { id: "caprese", name: "Insalata Caprese", desc: "Mozzarella di bufala, tomates anciennes, basilic, réduction de balsamique.", price: 70, cat: "Salades", veg: true },
  { id: "tiramisu", name: "Tiramisu Classico", desc: "Mascarpone onctueux, café espresso, cacao amer — préparé chaque matin.", price: 60, cat: "Desserts", veg: true, popular: true, badge: "Maison", img: tiramisuImg },
  { id: "panna", name: "Panna Cotta aux Fruits Rouges", desc: "Crème vanille Bourbon, coulis de fruits rouges, tuile aux amandes.", price: 55, cat: "Desserts", veg: true },
  { id: "limonade", name: "Limonade Maison au Basilic", desc: "Citrons d'Agadir pressés, basilic frais, eau pétillante.", price: 35, cat: "Boissons", veg: true },
  { id: "espresso", name: "Espresso Napolitain", desc: "Torréfaction italienne, crema dense, servi avec un amaretti.", price: 25, cat: "Boissons", veg: true },
  { id: "jus", name: "Jus d'Orange Frais", desc: "Oranges du Souss pressées à la commande.", price: 30, cat: "Boissons", veg: true, popular: true },
];
const FORMULE: Dish = { id: "formule-dejeuner", name: "Formule Déjeuner Rituel", desc: "Entrée + plat du jour + dessert ou café (11h–15h, lun.–ven.)", price: 89, cat: "Plats", popular: true };
const ALL = [...MENU, FORMULE];

type Review = { name: string; rating: number; text: string; date: string; dish?: string };
const SEED_REVIEWS: Review[] = [
  { name: "Yasmine B.", rating: 5, text: "La Diavola est la meilleure pizza que j'ai mangée à Agadir, pâte fine et bordure alvéolée comme à Naples. Service aux petits soins.", date: "Il y a 3 jours", dish: "Pizza Diavola" },
  { name: "Karim E.", rating: 4, text: "Linguine aux fruits de mer généreuses et bien relevées. Terrasse agréable le soir, pensez à réserver le week-end.", date: "Il y a 1 semaine", dish: "Linguine ai Frutti di Mare" },
  { name: "Sofia M.", rating: 5, text: "Tiramisu exceptionnel, on sent le café et le mascarpone frais. L'équipe nous a offert un limoncello maison, adorable.", date: "Il y a 2 semaines", dish: "Tiramisu Classico" },
  { name: "Omar T.", rating: 4, text: "Très bon rapport qualité-prix pour l'avenue des FAR. La formule déjeuner à 89 DH est une affaire.", date: "Il y a 2 semaines", dish: "Formule Déjeuner" },
  { name: "Léa D.", rating: 3, text: "Cuisine savoureuse mais attente un peu longue un samedi soir. Le loup grillé valait le détour.", date: "Il y a 3 semaines", dish: "Loup Grillé" },
  { name: "Hicham R.", rating: 5, text: "Commande en livraison arrivée chaude en 35 minutes. Les pâtes fraîches font vraiment la différence.", date: "Il y a 1 mois", dish: "Tagliatelle al Ragù" },
];

const GALLERY = [
  { src: heroImg, title: "La salle", sub: "Bois, pierre et lumière chaude" },
  { src: pizzaImg, title: "Pizza Diavola", sub: "Cuite au feu de bois à 450 °C" },
  { src: pastaImg, title: "Linguine ai Frutti di Mare", sub: "Pêche du matin d'Agadir" },
  { src: tiramisuImg, title: "Tiramisu Classico", sub: "Préparé chaque matin" },
];

const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const FAQS = [
  { q: "Livrez-vous à domicile ?", a: "Oui, livraison dans tout Agadir (centre, Founty, Sonaba, Haut-Founty…) en 30 à 45 minutes. Frais de livraison : 15 DH, offerts dès 200 DH de commande. Commandez depuis le panier ou par WhatsApp." },
  { q: "Puis-je réserver pour un groupe ou un événement ?", a: "Bien sûr : anniversaires, dîners d'entreprise et groupes jusqu'à 40 personnes. Réservez en ligne en précisant l'occasion, ou appelez-nous au 05 28 82 23 82 pour un menu sur mesure." },
  { q: "Y a-t-il un parking à proximité ?", a: "Un parking public se trouve à 2 minutes à pied sur l'avenue des Forces Armées Royales, et des places sont disponibles dans les rues adjacentes le soir." },
  { q: "Quels moyens de paiement acceptez-vous ?", a: "Espèces, cartes bancaires marocaines et internationales, et paiement à la livraison en espèces ou par TPE mobile." },
  { q: "Proposez-vous des plats végétariens ou sans gluten ?", a: "Oui : de nombreuses options végétariennes sont signalées dans le menu, et nos pâtes peuvent être préparées sans gluten sur demande (prévenez-nous lors de la réservation)." },
];

const inputCls = "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-[15px] text-[var(--ink)] placeholder:text-[#A08C6D]";
const labelCls = "block text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--olive-dark)] mb-1.5";

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "fill-[var(--gold)] text-[var(--gold)]" : "text-[#D8C9A6]"} />
      ))}
    </span>
  );
}

export default function App() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);
  const isOpen = now.getHours() >= 11;

  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [popKey, setPopKey] = useState(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (m: string) => {
    setToast(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  };

  const cartItems = Object.entries(cart).map(([id, qty]) => ({ dish: ALL.find((d) => d.id === id)!, qty })).filter((x) => x.dish && x.qty > 0);
  const cartCount = cartItems.reduce((s, x) => s + x.qty, 0);
  const subtotal = cartItems.reduce((s, x) => s + x.qty * x.dish.price, 0);
  const add = (d: Dish) => {
    setCart((c) => ({ ...c, [d.id]: (c[d.id] || 0) + 1 }));
    setPopKey((k) => k + 1);
    showToast(`${d.name} ajouté au panier`);
  };
  const setQty = (id: string, qty: number) =>
    setCart((c) => { const n = { ...c }; if (qty <= 0) delete n[id]; else n[id] = qty; return n; });

  // Menu filters
  const [cat, setCat] = useState("Tout");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<"tous" | "veg" | "spicy" | "popular">("tous");
  const dishes = MENU.filter((d) =>
    (cat === "Tout" || d.cat === cat) &&
    (tag === "tous" || (tag === "veg" && d.veg) || (tag === "spicy" && d.spicy) || (tag === "popular" && d.popular)) &&
    (d.name + d.desc).toLowerCase().includes(query.toLowerCase())
  );

  // Persistence helpers
  const idemRef = useRef<Record<string, string>>({});
  const createRecord = async (collection: string, value: Record<string, unknown>) => {
    const key = collection + JSON.stringify(value);
    if (!idemRef.current[key]) idemRef.current[key] = `k-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    return api("records.create", { collection, value, idempotency_key: idemRef.current[key] });
  };

  // Reviews
  const [savedReviews, setSavedReviews] = useState<Review[]>([]);
  useEffect(() => {
    api("records.list", { collection: "reviews" })
      .then((d) => {
        const recs = (d?.records || []) as { value: Review }[];
        setSavedReviews(recs.map((r) => r.value).filter((v) => v && v.name && v.text));
      })
      .catch(() => { });
  }, []);
  const [sort, setSort] = useState("recent");
  const [starFilter, setStarFilter] = useState(0);
  const unfilteredReviews = useMemo(() => [...savedReviews, ...SEED_REVIEWS], [savedReviews]);
  const reviewStats = useMemo(() => {
    const total = unfilteredReviews.length;
    const avg = total ? unfilteredReviews.reduce((s, r) => s + r.rating, 0) / total : 0;
    const dist = [5, 4, 3, 2, 1].map((s) => [
      s,
      total ? Math.round((unfilteredReviews.filter((r) => r.rating === s).length / total) * 100) : 0,
    ]);
    return {
      total,
      avgStars: Math.round(avg),
      avgStr: avg.toFixed(1).replace(".", ","),
      dist,
    };
  }, [unfilteredReviews]);
  const allReviews = useMemo(() => {
    let list = unfilteredReviews;
    if (starFilter) list = list.filter((r) => r.rating === starFilter);
    if (sort === "high") list = [...list].sort((a, b) => b.rating - a.rating);
    if (sort === "low") list = [...list].sort((a, b) => a.rating - b.rating);
    return list;
  }, [unfilteredReviews, sort, starFilter]);
  const [revForm, setRevForm] = useState({ name: "", rating: 5, text: "", dish: "" });
  const [revBusy, setRevBusy] = useState(false);
  const [revMsg, setRevMsg] = useState("");
  const submitReview = async () => {
    if (!revForm.name.trim() || !revForm.text.trim()) { setRevMsg("Indiquez votre nom et votre avis."); return; }
    setRevBusy(true); setRevMsg("");
    const value: Review = { name: revForm.name.trim(), rating: revForm.rating, text: revForm.text.trim(), dish: revForm.dish.trim() || undefined, date: "À l'instant" };
    try {
      const rec = await createRecord("reviews", { ...value });
      setSavedReviews((s) => [rec?.value || value, ...s]);
      setRevForm({ name: "", rating: 5, text: "", dish: "" });
      setRevMsg("Merci ! Votre avis est publié ci-contre.");
    } catch { setRevMsg("Impossible d'enregistrer l'avis pour le moment. Réessayez dans un instant."); }
    setRevBusy(false);
  };

  // Order
  const [mode, setMode] = useState<"place" | "emporter" | "livraison">("livraison");
  const deliveryFee = mode === "livraison" ? (subtotal >= 200 || subtotal === 0 ? 0 : 15) : 0;
  const total = subtotal + deliveryFee;
  const [orderForm, setOrderForm] = useState({ name: "", phone: "", address: "", note: "" });
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderMsg, setOrderMsg] = useState("");
  const [orderDone, setOrderDone] = useState<string | null>(null);
  const waOrderText = encodeURIComponent(
    `Bonjour Rituel Agadir, je souhaite commander :\n` +
    cartItems.map((x) => `• ${x.qty} × ${x.dish.name} — ${x.qty * x.dish.price} DH`).join("\n") +
    `\nMode : ${mode === "place" ? "Sur place" : mode === "emporter" ? "À emporter" : "Livraison"}` +
    (deliveryFee ? `\nLivraison : ${deliveryFee} DH` : "") +
    `\nTotal : ${total} DH\nNom : ${orderForm.name}\nTéléphone : ${orderForm.phone}` +
    (mode === "livraison" && orderForm.address ? `\nAdresse : ${orderForm.address}` : "") +
    (orderForm.note ? `\nNote : ${orderForm.note}` : "")
  );
  const submitOrder = async () => {
    if (!cartItems.length) { setOrderMsg("Votre panier est vide."); return; }
    if (!orderForm.name.trim() || !orderForm.phone.trim()) { setOrderMsg("Indiquez votre nom et votre téléphone."); return; }
    if (mode === "livraison" && !orderForm.address.trim()) { setOrderMsg("Indiquez l'adresse de livraison."); return; }
    setOrderBusy(true); setOrderMsg("");
    const ref = "CMD-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    try {
      await createRecord("orders", {
        ref, mode, total, deliveryFee,
        items: cartItems.map((x) => ({ name: x.dish.name, qty: x.qty, price: x.dish.price })),
        name: orderForm.name.trim(), phone: orderForm.phone.trim(),
        address: orderForm.address.trim(), note: orderForm.note.trim(),
        at: new Date().toISOString(),
      });
      setOrderDone(ref);
    } catch {
      setOrderMsg("La commande n'a pas pu être enregistrée ici — envoyez-la directement par WhatsApp ci-dessous, nous la confirmerons.");
      setOrderDone(ref);
    }
    setOrderBusy(false);
  };

  // Reservation
  const todayStr = now.toISOString().slice(0, 10);
  const [resa, setResa] = useState({ date: todayStr, time: "20:00", guests: 2, name: "", phone: "", occasion: "Dîner", zone: "Terrasse" });
  const [resaBusy, setResaBusy] = useState(false);
  const [resaMsg, setResaMsg] = useState("");
  const [resaDone, setResaDone] = useState<string | null>(null);
  const submitResa = async () => {
    if (!resa.name.trim() || !resa.phone.trim() || !resa.date) { setResaMsg("Complétez la date, votre nom et votre téléphone."); return; }
    setResaBusy(true); setResaMsg("");
    const ref = "RES-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    try {
      await createRecord("reservations", { ref, ...resa, at: new Date().toISOString() });
      setResaDone(ref);
    } catch { setResaMsg(`Réservation non enregistrée pour le moment. Appelez-nous au ${PHONE_DISPLAY}, nous gardons votre table.`); }
    setResaBusy(false);
  };

  // Contact + newsletter
  const [contact, setContact] = useState({ name: "", email: "", subject: "Question générale", message: "" });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactMsg, setContactMsg] = useState("");
  const submitContact = async () => {
    if (!contact.name.trim() || !contact.message.trim()) { setContactMsg("Indiquez votre nom et votre message."); return; }
    setContactBusy(true); setContactMsg("");
    try {
      await createRecord("contacts", { ...contact, at: new Date().toISOString() });
      setContact({ name: "", email: "", subject: "Question générale", message: "" });
      setContactMsg("Message bien reçu, merci ! Nous répondons sous 24 h ouvrées.");
    } catch { setContactMsg("Envoi impossible pour le moment — écrivez-nous sur WhatsApp ou appelez le " + PHONE_DISPLAY + "."); }
    setContactBusy(false);
  };
  const [newsEmail, setNewsEmail] = useState("");
  const [newsMsg, setNewsMsg] = useState("");
  const submitNews = async () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(newsEmail)) { setNewsMsg("Adresse e-mail invalide."); return; }
    try {
      await createRecord("newsletter", { email: newsEmail.trim(), at: new Date().toISOString() });
      setNewsEmail(""); setNewsMsg("Inscription confirmée — à très vite pour nos nouveautés !");
    } catch { setNewsMsg("Inscription impossible pour le moment, réessayez plus tard."); }
  };

  const [lightbox, setLightbox] = useState<number | null>(null);
  const [faqOpen, setFaqOpen] = useState(0);
  const nav = [["Accueil", "#accueil"], ["Menu", "#menu"], ["Galerie", "#galerie"], ["Avis", "#avis"], ["Réservation", "#reservation"], ["Localisation", "#localisation"], ["Contact", "#contact"]];

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--cream)]" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      {/* Header */}
      <header data-safe-area-sticky-top className="sticky z-40 border-b border-[var(--line)] bg-[var(--cream)]/95 backdrop-blur" style={{ top: "var(--safe-area-inset-top)" }}>
        <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 sm:px-6">
          <a href="#accueil" className="flex items-baseline gap-2 shrink-0">
            <span className="font-display text-[26px] font-bold tracking-wide text-[var(--olive-dark)]">RITUEL 1234</span>
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--terra)] sm:inline">Agadir</span>
          </a>
          <nav className="mx-auto hidden items-center gap-5 lg:flex">
            {nav.map(([l, h]) => (
              <a key={h} href={h} className="text-[14px] font-medium text-[var(--ink)] hover:text-[var(--terra)]">{l}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <a href={PHONE_LINK} className="hidden items-center gap-1.5 text-[14px] font-semibold text-[var(--olive-dark)] md:flex"><Phone size={16} /> {PHONE_DISPLAY}</a>
            <button onClick={() => setCartOpen(true)} aria-label="Ouvrir le panier" className="relative rounded-full bg-[var(--olive)] p-2.5 text-white hover:bg-[var(--olive-dark)]">
              <ShoppingBag size={19} />
              {cartCount > 0 && <span key={popKey} className="pop absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--terra)] px-1 text-[11px] font-bold">{cartCount}</span>}
            </button>
            <a href="#reservation" className="hidden rounded-full bg-[var(--terra)] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[var(--terra-dark)] sm:block">Réserver</a>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu de navigation" className="rounded-full border border-[var(--line)] bg-white p-2.5 lg:hidden">
              {menuOpen ? <X size={19} /> : <MenuIcon size={19} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-[var(--line)] bg-[var(--paper)] px-4 py-3 lg:hidden">
            {nav.map(([l, h]) => (
              <a key={h} href={h} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-[var(--sand)]">{l}</a>
            ))}
          </nav>
        )}
      </header>

      {/* Hero */}
      <section id="accueil" className="relative flex min-h-[88svh] items-end overflow-hidden bg-[var(--olive-dark)]">
        <div role="img" aria-label="Salle du restaurant Rituel Agadir" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroImg})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />
        <div className="relative mx-auto w-full max-w-[1600px] px-4 pb-10 pt-24 text-white sm:px-6 sm:pb-14 sm:pt-32">
          <div className="rise max-w-2xl">
            <p className="mb-3 inline-flex flex-wrap items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-[13px] font-medium backdrop-blur">
              <span className={`h-2.5 w-2.5 rounded-full ${isOpen ? "bg-green-400" : "bg-red-400"}`} />
              {isOpen ? "Ouvert · jusqu'à minuit" : "Fermé · ouvre à 11h00"} · Tous les jours 11:00–00:00
            </p>
            <h1 className="font-display text-[clamp(2.6rem,8vw,5.2rem)] font-semibold leading-[1.02]">L'Italie, au cœur d'Agadir.</h1>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/90">
              Pizzas au feu de bois, pâtes fraîches roulées chaque matin et tiramisu maison,
              avenue des Forces Armées Royales — sur place, à emporter ou en livraison.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
              <Stars value={reviewStats.avgStars} size={18} />
              <strong>{reviewStats.avgStr}/5</strong><span className="text-white/80">· {reviewStats.total} avis clients</span>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#reservation" className="rounded-full bg-[var(--terra)] px-6 py-3.5 font-semibold text-white hover:bg-[var(--terra-dark)]">Réserver une table</a>
              <a href="#menu" className="rounded-full bg-white px-6 py-3.5 font-semibold text-[var(--olive-dark)] hover:bg-[var(--sand)]">Voir le menu</a>
              <a href={PHONE_LINK} className="inline-flex items-center gap-2 rounded-full border border-white/60 px-5 py-3.5 font-semibold backdrop-blur hover:bg-white/15"><Phone size={17} /> Appeler</a>
              <a href={`${WA}?text=${encodeURIComponent("Bonjour Rituel Agadir, je souhaite des informations.")}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 font-semibold text-[#0B3D20] hover:brightness-105"><MessageCircle size={17} /> WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      {/* À propos */}
      <section className="texture">
        <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
            <div>
              <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-semibold leading-tight text-[var(--olive-dark)]">Un rituel, chaque jour, depuis notre four en pierre.</h2>
              <p className="mt-4 leading-relaxed text-[var(--muted)]">
                Notre pâte lève 48 heures, nos pâtes sont façonnées à la main et nos produits
                viennent du marché d'Agadir comme de petits producteurs italiens. Une cuisine
                généreuse, sans chichis, à deux pas de la corniche.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-[13px] font-medium">
                {["Sur place", "À emporter", "Livraison 30–45 min"].map((s) => (
                  <span key={s} className="rounded-full border border-[var(--olive)] px-3.5 py-1.5 text-[var(--olive-dark)]">{s}</span>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { icon: Flame, t: "Feu de bois", d: "Four en pierre à 450 °C, pizza en 90 secondes" },
                { icon: Wheat, t: "Pâtes fraîches", d: "Tagliatelle et linguine roulées chaque matin" },
                { icon: Sparkles, t: "Desserts maison", d: "Tiramisu et panna cotta du jour" },
                { icon: Bike, t: "Livraison rapide", d: "Tout Agadir, offerte dès 200 DH" },
                { icon: Accessibility, t: "Accessible", d: "Entrée de plain-pied, terrasse spacieuse" },
                { icon: CreditCard, t: "Paiements", d: "Espèces, cartes, TPE à la livraison" },
              ].map(({ icon: Icon, t, d }) => (
                <div key={t} className="rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-4">
                  <Icon className="text-[var(--terra)]" size={24} />
                  <h3 className="mt-2.5 font-display text-[19px] font-semibold leading-tight">{t}</h3>
                  <p className="mt-1 text-[13.5px] leading-snug text-[var(--muted)]">{d}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Offre du jour */}
          <div className="mt-12 flex flex-col items-start gap-4 rounded-3xl bg-[var(--terra)] p-6 text-white sm:p-8 md:flex-row md:items-center">
            <div className="flex-1">
              <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-white/80">Offre du jour · {DAYS[now.getDay()]}</p>
              <h3 className="mt-1 font-display text-[30px] font-semibold leading-tight">Formule Déjeuner — 89 DH</h3>
              <p className="mt-1 text-white/90">Entrée du jour + plat (pizza, pâtes ou plat du marché) + dessert ou café. Du lundi au vendredi, de 11h à 15h, sur place ou à emporter.</p>
            </div>
            <button onClick={() => add(FORMULE)} className="shrink-0 rounded-full bg-white px-6 py-3.5 font-semibold text-[var(--terra-dark)] hover:bg-[var(--sand)]">
              Ajouter la formule · 89 DH
            </button>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="bg-[var(--paper)]">
        <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-semibold text-[var(--olive-dark)]">Le menu</h2>
              <p className="mt-1 text-[var(--muted)]">Prix en dirhams, taxes comprises. Ajoutez vos plats puis commandez en un geste.</p>
            </div>
            <label className="relative w-full sm:w-72">
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un plat…" className={`${inputCls} pl-10`} aria-label="Rechercher un plat" />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`rounded-full px-4 py-2 text-[14px] font-semibold ${cat === c ? "bg-[var(--olive)] text-white" : "border border-[var(--line)] bg-white text-[var(--olive-dark)] hover:bg-[var(--sand)]"}`}>{c}</button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {([["tous", "Tout"], ["veg", "Végétarien"], ["spicy", "Épicé"], ["popular", "Populaire"]] as const).map(([v, l]) => (
              <button key={v} onClick={() => setTag(v)} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium ${tag === v ? "bg-[var(--terra)] text-white" : "bg-[var(--sand)] text-[var(--ink)] hover:brightness-95"}`}>
                {v === "veg" && <Leaf size={14} />}{v === "spicy" && <Flame size={14} />}{v === "popular" && <Star size={14} />}{l}
              </button>
            ))}
          </div>

          {dishes.length === 0 && <p className="py-14 text-center text-[var(--muted)]">Aucun plat ne correspond à cette recherche.</p>}
          <div className="mt-8 grid gap-x-10 gap-y-2 md:grid-cols-2">
            {dishes.map((d) => (
              <article key={d.id} className="flex gap-4 border-b border-dashed border-[var(--line)] py-4">
                {d.img ? (
                  <span role="img" aria-label={d.name} className="h-20 w-20 shrink-0 rounded-2xl bg-cover bg-center sm:h-24 sm:w-24" style={{ backgroundImage: `url(${d.img})` }} />
                ) : (
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[var(--sand)] font-display text-[30px] font-semibold text-[var(--olive)] sm:h-24 sm:w-24">{d.name.replace(/^(Pizza|Salade|Insalata|Linguine|Tagliatelle|Spaghetti)\s/, "").charAt(0)}</span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-[21px] font-semibold leading-tight">{d.name}</h3>
                    {d.badge && <span className="rounded-full bg-[var(--terra)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">{d.badge}</span>}
                    {d.veg && <span className="inline-flex items-center gap-1 rounded-full bg-[#E6EDD4] px-2 py-0.5 text-[11px] font-semibold text-[var(--olive-dark)]"><Leaf size={11} /> Végétarien</span>}
                    {d.spicy && <span className="inline-flex items-center gap-1 rounded-full bg-[#F7E0D2] px-2 py-0.5 text-[11px] font-semibold text-[var(--terra-dark)]"><Flame size={11} /> Épicé</span>}
                    {d.popular && <span className="inline-flex items-center gap-1 rounded-full bg-[#F3E8C8] px-2 py-0.5 text-[11px] font-semibold text-[#7A5C10]"><Star size={11} /> Populaire</span>}
                  </div>
                  <p className="mt-1 text-[14px] leading-snug text-[var(--muted)] [overflow-wrap:anywhere]">{d.desc}</p>
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <span className="font-display text-[22px] font-bold text-[var(--olive-dark)]">{d.price} DH</span>
                    {cart[d.id] ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--olive)] p-1 text-white">
                        <button onClick={() => setQty(d.id, cart[d.id] - 1)} aria-label={`Retirer un ${d.name}`} className="rounded-full p-1.5 hover:bg-white/20"><Minus size={16} /></button>
                        <span className="min-w-6 text-center font-bold">{cart[d.id]}</span>
                        <button onClick={() => add(d)} aria-label={`Ajouter un ${d.name}`} className="rounded-full p-1.5 hover:bg-white/20"><Plus size={16} /></button>
                      </span>
                    ) : (
                      <button onClick={() => add(d)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--olive)] px-4 py-2 text-[14px] font-semibold text-[var(--olive-dark)] hover:bg-[var(--olive)] hover:text-white">
                        <Plus size={16} /> Ajouter
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          {cartCount > 0 && (
            <button onClick={() => setCartOpen(true)} className="sticky bottom-5 z-30 mx-auto mt-8 flex items-center gap-2.5 rounded-full bg-[var(--terra)] px-6 py-3.5 font-semibold text-white shadow-xl hover:bg-[var(--terra-dark)]">
              <ShoppingBag size={19} /> Voir le panier · {cartCount} article{cartCount > 1 ? "s" : ""} · {subtotal} DH
            </button>
          )}
        </div>
      </section>

      {/* Galerie */}
      <section id="galerie" className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6">
        <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-semibold text-[var(--olive-dark)]">Galerie</h2>
        <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {GALLERY.map((g, i) => (
            <button key={g.title} onClick={() => setLightbox(i)} className={`group relative overflow-hidden rounded-3xl text-left ${i === 0 ? "col-span-2 row-span-2" : ""}`}>
              <img src={g.src} alt={g.title} className={`w-full object-cover transition duration-500 group-hover:scale-105 ${i === 0 ? "h-full min-h-[320px]" : "h-44 sm:h-56"}`} />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-10 text-white">
                <span className="block font-display text-[20px] font-semibold leading-tight">{g.title}</span>
                <span className="block text-[13px] text-white/85">{g.sub}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Avis */}
      <section id="avis" className="bg-[var(--olive-dark)] text-white">
        <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6">
          <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-semibold">Ce que disent nos clients</h2>
          <div className="mt-8 grid gap-10 lg:grid-cols-[320px_1fr]">
            <div>
              <div className="flex items-end gap-3">
                <span className="font-display text-[52px] font-bold leading-none sm:text-[76px]">{reviewStats.avgStr}</span>
                <span className="pb-2">
                  <Stars value={reviewStats.avgStars} size={20} />
                  <span className="mt-1 block text-[14px] text-white/75">{reviewStats.total} avis vérifiés</span>
                </span>
              </div>
              <div className="mt-6 space-y-2">
                {reviewStats.dist.map(([s, p]) => (
                  <button key={s} onClick={() => setStarFilter(starFilter === s ? 0 : s)} className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1 text-[14px] hover:bg-white/10 ${starFilter === s ? "bg-white/15" : ""}`} aria-label={`Filtrer les avis ${s} étoiles`}>
                    <span className="w-8 shrink-0 text-left">{s} ★</span>
                    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/20"><span className="block h-full rounded-full bg-[var(--gold)]" style={{ width: `${p}%` }} /></span>
                    <span className="w-10 shrink-0 text-right text-white/75">{p} %</span>
                  </button>
                ))}
              </div>
              {starFilter > 0 && <button onClick={() => setStarFilter(0)} className="mt-3 text-[14px] font-semibold text-[var(--gold)] underline">Afficher tous les avis</button>}

              <form className="mt-8 rounded-3xl bg-white p-5 text-[var(--ink)]" onSubmit={(e) => { e.preventDefault(); submitReview(); }}>
                <h3 className="font-display text-[23px] font-semibold">Laisser un avis</h3>
                <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Votre note">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button type="button" key={i} onClick={() => setRevForm({ ...revForm, rating: i })} aria-label={`${i} étoile${i > 1 ? "s" : ""}`} className="p-0.5">
                      <Star size={28} className={i <= revForm.rating ? "fill-[var(--gold)] text-[var(--gold)]" : "text-[#D8C9A6]"} />
                    </button>
                  ))}
                </div>
                <div className="mt-3 space-y-3">
                  <input value={revForm.name} onChange={(e) => setRevForm({ ...revForm, name: e.target.value })} placeholder="Votre nom" className={inputCls} aria-label="Votre nom" />
                  <input value={revForm.dish} onChange={(e) => setRevForm({ ...revForm, dish: e.target.value })} placeholder="Plat dégusté (optionnel)" className={inputCls} aria-label="Plat dégusté" />
                  <textarea value={revForm.text} onChange={(e) => setRevForm({ ...revForm, text: e.target.value })} placeholder="Racontez votre expérience…" rows={3} className={inputCls} aria-label="Votre avis" />
                </div>
                {revMsg && <p className="mt-3 rounded-xl bg-[var(--sand)] px-3.5 py-2.5 text-[14px]">{revMsg}</p>}
                <button disabled={revBusy} className="mt-4 w-full rounded-full bg-[var(--terra)] py-3 font-semibold text-white hover:bg-[var(--terra-dark)] disabled:opacity-60">
                  {revBusy ? "Publication…" : "Publier mon avis"}
                </button>
              </form>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] text-white/75">Trier :</span>
                {[["recent", "Plus récents"], ["high", "Meilleures notes"], ["low", "Notes basses"]].map(([v, l]) => (
                  <button key={v} onClick={() => setSort(v)} className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-medium ${sort === v ? "bg-[var(--gold)] text-[var(--olive-dark)]" : "bg-white/12 text-white hover:bg-white/20"}`}>{l}</button>
                ))}
              </div>
              {allReviews.length === 0 && <p className="mt-8 text-white/80">Aucun avis avec cette note pour le moment.</p>}
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {allReviews.map((r, i) => (
                  <article key={r.name + i} className="rounded-3xl bg-white/[0.07] p-5 ring-1 ring-white/10">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--terra)] font-display text-[19px] font-bold">{r.name.charAt(0).toUpperCase()}</span>
                      <div className="min-w-0">
                        <p className="font-semibold [overflow-wrap:anywhere]">{r.name}</p>
                        <p className="text-[12.5px] text-white/65">{r.date}{r.dish ? ` · ${r.dish}` : ""}</p>
                      </div>
                      <span className="ml-auto shrink-0"><Stars value={r.rating} size={14} /></span>
                    </div>
                    <p className="mt-3 leading-relaxed text-white/92 [overflow-wrap:anywhere]">{r.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Réservation */}
      <section id="reservation" className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-semibold leading-tight text-[var(--olive-dark)]">Réserver une table</h2>
            <p className="mt-3 leading-relaxed text-[var(--muted)]">
              Terrasse au soleil couchant ou salle feutrée près du four : choisissez votre moment,
              nous confirmons immédiatement avec un numéro de réservation. Pour plus de 10 convives,
              appelez-nous au <a href={PHONE_LINK} className="font-semibold text-[var(--terra)]">{PHONE_DISPLAY}</a>.
            </p>
            <ul className="mt-6 space-y-3 text-[15px]">
              {["Confirmation immédiate avec numéro de réservation", "Table gardée 15 minutes après l'heure réservée", "Annulation gratuite jusqu'à 2 h avant, par téléphone ou WhatsApp"].map((s) => (
                <li key={s} className="flex gap-2.5"><CalendarCheck size={19} className="mt-0.5 shrink-0 text-[var(--olive)]" />{s}</li>
              ))}
            </ul>
            <div role="img" aria-label="Pizza au feu de bois servie à table" className="mt-8 hidden h-56 w-full rounded-3xl bg-cover bg-center lg:block" style={{ backgroundImage: `url(${pizzaImg})` }} />
          </div>
          <div className="rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-5 sm:p-7">
            {resaDone ? (
              <div className="py-6 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6EDD4]"><CalendarCheck size={30} className="text-[var(--olive-dark)]" /></span>
                <h3 className="mt-4 font-display text-[28px] font-semibold">Table réservée, {resa.name.split(" ")[0]} !</h3>
                <p className="mx-auto mt-2 max-w-sm text-[var(--muted)]">
                  {resa.guests} personne{resa.guests > 1 ? "s" : ""} · {resa.zone} · le {new Date(resa.date + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} à {resa.time.replace(":", "h")}.
                </p>
                <p className="mt-4 inline-block rounded-full bg-[var(--sand)] px-5 py-2 font-mono font-bold tracking-wider">N° {resaDone}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <a href={`${WA}?text=${encodeURIComponent(`Bonjour, je confirme ma réservation ${resaDone} le ${resa.date} à ${resa.time} pour ${resa.guests} personnes (${resa.name}).`)}`} target="_blank" rel="noopener" className="rounded-full bg-[#25D366] px-5 py-3 font-semibold text-[#0B3D20]">Confirmer sur WhatsApp</a>
                  <button onClick={() => setResaDone(null)} className="rounded-full border border-[var(--olive)] px-5 py-3 font-semibold text-[var(--olive-dark)]">Nouvelle réservation</button>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); submitResa(); }}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className={labelCls} htmlFor="r-date">Date</label>
                    <input id="r-date" type="date" min={todayStr} value={resa.date} onChange={(e) => setResa({ ...resa, date: e.target.value })} className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="r-time">Heure</label>
                    <select id="r-time" value={resa.time} onChange={(e) => setResa({ ...resa, time: e.target.value })} className={inputCls}>
                      {["11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00", "22:30"].map((t) => <option key={t} value={t}>{t.replace(":", "h")}</option>)}
                    </select></div>
                  <div><label className={labelCls}>Convives</label>
                    <span className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white px-2 py-1.5">
                      <button type="button" aria-label="Moins de convives" onClick={() => setResa({ ...resa, guests: Math.max(1, resa.guests - 1) })} className="rounded-full p-2 hover:bg-[var(--sand)]"><Minus size={17} /></button>
                      <strong>{resa.guests} pers.</strong>
                      <button type="button" aria-label="Plus de convives" onClick={() => setResa({ ...resa, guests: Math.min(12, resa.guests + 1) })} className="rounded-full p-2 hover:bg-[var(--sand)]"><Plus size={17} /></button>
                    </span></div>
                  <div><label className={labelCls} htmlFor="r-zone">Zone</label>
                    <select id="r-zone" value={resa.zone} onChange={(e) => setResa({ ...resa, zone: e.target.value })} className={inputCls}>
                      <option>Terrasse</option><option>Intérieur</option><option>Près du four</option>
                    </select></div>
                  <div><label className={labelCls} htmlFor="r-name">Nom</label>
                    <input id="r-name" value={resa.name} onChange={(e) => setResa({ ...resa, name: e.target.value })} placeholder="Votre nom" className={inputCls} /></div>
                  <div><label className={labelCls} htmlFor="r-phone">Téléphone</label>
                    <input id="r-phone" type="tel" value={resa.phone} onChange={(e) => setResa({ ...resa, phone: e.target.value })} placeholder="06 XX XX XX XX" className={inputCls} /></div>
                  <div className="sm:col-span-2"><label className={labelCls} htmlFor="r-occ">Occasion</label>
                    <select id="r-occ" value={resa.occasion} onChange={(e) => setResa({ ...resa, occasion: e.target.value })} className={inputCls}>
                      {["Dîner", "Déjeuner", "Anniversaire", "Dîner en amoureux", "Repas de famille", "Repas d'affaires", "Autre"].map((o) => <option key={o}>{o}</option>)}
                    </select></div>
                </div>
                {resaMsg && <p className="mt-4 rounded-xl bg-[#F7E0D2] px-4 py-3 text-[14.5px] text-[var(--terra-dark)]">{resaMsg}</p>}
                <button disabled={resaBusy} className="mt-5 w-full rounded-full bg-[var(--terra)] py-3.5 font-semibold text-white hover:bg-[var(--terra-dark)] disabled:opacity-60">
                  {resaBusy ? "Réservation en cours…" : "Confirmer la réservation"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Localisation */}
      <section id="localisation" className="bg-[var(--paper)]">
        <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6">
          <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-semibold text-[var(--olive-dark)]">Nous trouver</h2>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl bg-[var(--olive)] p-6 text-white sm:p-8">
              <MapPin size={30} />
              <h3 className="mt-3 font-display text-[28px] font-semibold leading-tight">Rituel Agadir</h3>
              <p className="mt-2 text-[17px] leading-relaxed text-white/92">{ADDRESS}</p>
              <p className="mt-3 flex items-center gap-2 text-white/85"><Car size={18} /> Parking public à 2 minutes · Bus lignes 5, 12 et 22 (arrêt FAR)</p>
              <p className="mt-1.5 flex items-center gap-2 text-white/85"><Accessibility size={18} /> Entrée accessible aux personnes à mobilité réduite</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={MAPS_URL} target="_blank" rel="noopener" className="rounded-full bg-white px-6 py-3 font-semibold text-[var(--olive-dark)] hover:bg-[var(--sand)]">Itinéraire Google Maps</a>
                <a href={PHONE_LINK} className="inline-flex items-center gap-2 rounded-full border border-white/60 px-5 py-3 font-semibold hover:bg-white/15"><Phone size={17} /> {PHONE_DISPLAY}</a>
              </div>
            </div>
            <div className="rounded-3xl border border-[var(--line)] bg-[var(--cream)] p-6 sm:p-8">
              <h3 className="flex items-center gap-2 font-display text-[24px] font-semibold"><Clock className="text-[var(--terra)]" /> Horaires d'ouverture</h3>
              <ul className="mt-4 divide-y divide-[var(--line)]">
                {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                  <li key={d} className={`flex items-center justify-between py-2.5 ${d === now.getDay() ? "font-bold text-[var(--terra-dark)]" : ""}`}>
                    <span>{DAYS[d]}{d === now.getDay() ? " · aujourd'hui" : ""}</span>
                    <span>11:00 – 00:00</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--sand)] px-4 py-2 text-[14px] font-semibold">
                <span className={`h-2.5 w-2.5 rounded-full ${isOpen ? "bg-green-600" : "bg-red-500"}`} />
                {isOpen ? "Actuellement ouvert — cuisine jusqu'à 23h30" : "Actuellement fermé — réouverture à 11h00"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact + FAQ */}
      <section id="contact" className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6">
        <h2 className="font-display text-[clamp(2rem,5vw,3rem)] font-semibold text-[var(--olive-dark)]">Contact</h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div>
            <div className="flex flex-wrap gap-2.5">
              <a href={PHONE_LINK} className="inline-flex items-center gap-2 rounded-full bg-[var(--olive)] px-5 py-3 font-semibold text-white hover:bg-[var(--olive-dark)]"><Phone size={17} /> {PHONE_DISPLAY}</a>
              <a href={`${WA}?text=${encodeURIComponent("Bonjour Rituel Agadir !")}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 font-semibold text-[#0B3D20]"><MessageCircle size={17} /> WhatsApp</a>
              <a href="mailto:contact@rituel-agadir.ma" className="inline-flex items-center gap-2 rounded-full border border-[var(--olive)] px-5 py-3 font-semibold text-[var(--olive-dark)] hover:bg-[var(--sand)]"><Mail size={17} /> contact@rituel-agadir.ma</a>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram" className="rounded-full border border-[var(--line)] bg-white p-3 hover:bg-[var(--sand)]"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg></a>
              <a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook" className="rounded-full border border-[var(--line)] bg-white p-3 hover:bg-[var(--sand)]"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg></a>
            </div>
            <form className="mt-7 rounded-3xl border border-[var(--line)] bg-[var(--paper)] p-5 sm:p-6" onSubmit={(e) => { e.preventDefault(); submitContact(); }}>
              <h3 className="font-display text-[23px] font-semibold">Écrivez-nous</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div><label className={labelCls} htmlFor="c-name">Nom</label>
                  <input id="c-name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className={inputCls} placeholder="Votre nom" /></div>
                <div><label className={labelCls} htmlFor="c-email">E-mail</label>
                  <input id="c-email" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className={inputCls} placeholder="vous@exemple.ma" /></div>
                <div className="sm:col-span-2"><label className={labelCls} htmlFor="c-sub">Sujet</label>
                  <select id="c-sub" value={contact.subject} onChange={(e) => setContact({ ...contact, subject: e.target.value })} className={inputCls}>
                    {["Question générale", "Événement / privatisation", "Commande de groupe", "Allergies & régimes", "Recrutement", "Autre"].map((s) => <option key={s}>{s}</option>)}
                  </select></div>
                <div className="sm:col-span-2"><label className={labelCls} htmlFor="c-msg">Message</label>
                  <textarea id="c-msg" rows={4} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} className={inputCls} placeholder="Votre message…" /></div>
              </div>
              {contactMsg && <p className="mt-4 rounded-xl bg-[var(--sand)] px-4 py-3 text-[14.5px]">{contactMsg}</p>}
              <button disabled={contactBusy} className="mt-5 w-full rounded-full bg-[var(--olive)] py-3.5 font-semibold text-white hover:bg-[var(--olive-dark)] disabled:opacity-60">
                {contactBusy ? "Envoi…" : "Envoyer le message"}
              </button>
            </form>
          </div>
          <div>
            <h3 className="font-display text-[26px] font-semibold">Questions fréquentes</h3>
            <div className="mt-4 space-y-2.5">
              {FAQS.map((f, i) => (
                <div key={f.q} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--paper)]">
                  <button onClick={() => setFaqOpen(faqOpen === i ? -1 : i)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-semibold" aria-expanded={faqOpen === i}>
                    {f.q}
                    <ChevronDown size={19} className={`shrink-0 text-[var(--terra)] transition ${faqOpen === i ? "rotate-180" : ""}`} />
                  </button>
                  {faqOpen === i && <p className="px-5 pb-5 leading-relaxed text-[var(--muted)]">{f.a}</p>}
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-3xl bg-[var(--sand)] p-6">
              <h3 className="flex items-center gap-2 font-display text-[23px] font-semibold"><UtensilsCrossed className="text-[var(--terra)]" /> La lettre de Rituel</h3>
              <p className="mt-1.5 text-[15px] text-[var(--muted)]">Nouveaux plats, soirées spéciales et offres — une fois par mois, sans spam.</p>
              <form className="mt-4 flex flex-col gap-2.5 sm:flex-row" onSubmit={(e) => { e.preventDefault(); submitNews(); }}>
                <input type="email" value={newsEmail} onChange={(e) => setNewsEmail(e.target.value)} placeholder="Votre e-mail" aria-label="E-mail pour la newsletter" className={`${inputCls} flex-1`} />
                <button className="shrink-0 rounded-full bg-[var(--terra)] px-6 py-3 font-semibold text-white hover:bg-[var(--terra-dark)]">Je m'inscris</button>
              </form>
              {newsMsg && <p className="mt-3 text-[14.5px] font-medium">{newsMsg}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--olive-dark)] text-white">
        <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-[30px] font-bold tracking-wide">RITUEL <span className="text-[15px] font-semibold uppercase tracking-[0.25em] text-[var(--gold)]">Agadir</span></p>
            <p className="mt-3 max-w-sm leading-relaxed text-white/80">Cuisine italienne au feu de bois, pâtes fraîches et desserts maison, avenue des Forces Armées Royales.</p>
            <p className="mt-4 flex items-center gap-2"><Stars value={reviewStats.avgStars} size={16} /> <strong>{reviewStats.avgStr}/5</strong><span className="text-white/70">· {reviewStats.total} avis</span></p>
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Explorer</h3>
            <ul className="mt-3.5 space-y-2 text-white/85">
              {nav.map(([l, h]) => <li key={h}><a href={h} className="hover:text-white hover:underline">{l}</a></li>)}
            </ul>
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-[0.2em] text-[var(--gold)]">Pratique</h3>
            <ul className="mt-3.5 space-y-2.5 text-white/85">
              <li className="flex gap-2"><MapPin size={17} className="mt-0.5 shrink-0" />{ADDRESS}</li>
              <li><a href={PHONE_LINK} className="flex gap-2 hover:underline"><Phone size={17} className="shrink-0" />{PHONE_DISPLAY}</a></li>
              <li><a href="mailto:contact@rituel-agadir.ma" className="flex gap-2 hover:underline"><Mail size={17} className="shrink-0" />contact@rituel-agadir.ma</a></li>
              <li className="flex gap-2"><Clock size={17} className="shrink-0" />Tous les jours · 11:00–00:00</li>
              <li className="flex gap-2"><Truck size={17} className="shrink-0" />Livraison offerte dès 200 DH</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/15 py-5 text-center text-[13.5px] text-white/65">
          © {now.getFullYear()} Rituel Agadir — Site de démonstration. Buon appetito !
        </div>
      </footer>

      {/* WhatsApp flottant */}
      <a href={`${WA}?text=${encodeURIComponent("Bonjour Rituel Agadir, je souhaite commander / réserver.")}`} target="_blank" rel="noopener" aria-label="Nous écrire sur WhatsApp"
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-3.5 py-3 font-semibold text-[#0B3D20] shadow-xl hover:brightness-105 sm:bottom-5 sm:right-5 sm:py-3.5 sm:pl-4 sm:pr-5">
        <MessageCircle size={22} /> <span className="hidden sm:inline">WhatsApp</span>
      </a>

      {toast && (
        <p className="fixed bottom-5 left-5 z-50 max-w-[75vw] rounded-full bg-[var(--olive-dark)] px-5 py-3 font-medium text-white shadow-xl [overflow-wrap:anywhere]">{toast}</p>
      )}

      {/* Panier / commande */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55 pt-[max(1rem,var(--safe-area-inset-top))]" role="dialog" aria-label="Panier et commande">
          <div className="flex min-h-full items-end justify-center sm:items-center sm:p-4">
            <div className="w-full max-w-lg rounded-t-3xl bg-[var(--cream)] p-5 pb-8 sm:rounded-3xl sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[28px] font-semibold">Votre commande</h2>
                <button onClick={() => setCartOpen(false)} aria-label="Fermer le panier" className="rounded-full bg-[var(--sand)] p-2"><X size={20} /></button>
              </div>

              {orderDone ? (
                <div className="py-5 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6EDD4]"><ShoppingBag size={28} className="text-[var(--olive-dark)]" /></span>
                  <h3 className="mt-4 font-display text-[26px] font-semibold">Commande {orderDone}</h3>
                  {orderMsg && <p className="mx-auto mt-2 max-w-sm text-[14.5px] text-[var(--terra-dark)]">{orderMsg}</p>}
                  <p className="mx-auto mt-2 max-w-sm text-[var(--muted)]">
                    Total {total} DH · {mode === "livraison" ? "livraison estimée 30–45 min" : mode === "emporter" ? "prête dans 20 min" : "nous préparons votre table"}.
                    Envoyez le récapitulatif sur WhatsApp pour la confirmation immédiate.
                  </p>
                  <a href={`${WA}?text=${waOrderText}`} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 font-semibold text-[#0B3D20]">
                    <MessageCircle size={19} /> Envoyer sur WhatsApp
                  </a>
                  <button onClick={() => { setCart({}); setOrderDone(null); setOrderMsg(""); setCartOpen(false); }} className="mt-3 block w-full rounded-full border border-[var(--olive)] py-3 font-semibold text-[var(--olive-dark)]">
                    Terminer
                  </button>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[var(--muted)]">Votre panier est vide.</p>
                  <a href="#menu" onClick={() => setCartOpen(false)} className="mt-4 inline-block rounded-full bg-[var(--terra)] px-6 py-3 font-semibold text-white">Découvrir le menu</a>
                </div>
              ) : (
                <>
                  <ul className="mt-4 divide-y divide-[var(--line)]">
                    {cartItems.map(({ dish, qty }) => (
                      <li key={dish.id} className="flex items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold leading-tight [overflow-wrap:anywhere]">{dish.name}</p>
                          <p className="text-[13.5px] text-[var(--muted)]">{dish.price} DH l'unité</p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--line)] bg-white p-1">
                          <button onClick={() => setQty(dish.id, qty - 1)} aria-label={`Retirer un ${dish.name}`} className="rounded-full p-1.5 hover:bg-[var(--sand)]"><Minus size={15} /></button>
                          <span className="min-w-6 text-center font-bold">{qty}</span>
                          <button onClick={() => add(dish)} aria-label={`Ajouter un ${dish.name}`} className="rounded-full p-1.5 hover:bg-[var(--sand)]"><Plus size={15} /></button>
                        </span>
                        <span className="w-16 shrink-0 text-right font-bold">{qty * dish.price} DH</span>
                        <button onClick={() => setQty(dish.id, 0)} aria-label={`Supprimer ${dish.name}`} className="shrink-0 text-[var(--terra)]"><Trash2 size={17} /></button>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Mode de commande">
                    {([["place", "Sur place"], ["emporter", "À emporter"], ["livraison", "Livraison"]] as const).map(([v, l]) => (
                      <button key={v} onClick={() => setMode(v)} className={`rounded-xl px-2 py-2.5 text-[13.5px] font-semibold ${mode === v ? "bg-[var(--olive)] text-white" : "border border-[var(--line)] bg-white"}`}>{l}</button>
                    ))}
                  </div>

                  <dl className="mt-4 space-y-1.5 text-[15px]">
                    <div className="flex justify-between"><dt className="text-[var(--muted)]">Sous-total</dt><dd>{subtotal} DH</dd></div>
                    {mode === "livraison" && (
                      <div className="flex justify-between"><dt className="text-[var(--muted)]">Livraison {deliveryFee === 0 ? "(offerte dès 200 DH)" : ""}</dt><dd>{deliveryFee === 0 ? "Offerte" : `${deliveryFee} DH`}</dd></div>
                    )}
                    <div className="flex justify-between border-t border-[var(--line)] pt-2 text-[18px] font-bold"><dt>Total</dt><dd>{total} DH</dd></div>
                  </dl>

                  <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                    <div><label className={labelCls} htmlFor="o-name">Nom</label>
                      <input id="o-name" value={orderForm.name} onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })} className={inputCls} placeholder="Votre nom" /></div>
                    <div><label className={labelCls} htmlFor="o-phone">Téléphone</label>
                      <input id="o-phone" type="tel" value={orderForm.phone} onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })} className={inputCls} placeholder="06 XX XX XX XX" /></div>
                    {mode === "livraison" && (
                      <div className="sm:col-span-2"><label className={labelCls} htmlFor="o-addr">Adresse de livraison</label>
                        <input id="o-addr" value={orderForm.address} onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })} className={inputCls} placeholder="Rue, immeuble, quartier à Agadir" /></div>
                    )}
                    <div className="sm:col-span-2"><label className={labelCls} htmlFor="o-note">Note (optionnel)</label>
                      <input id="o-note" value={orderForm.note} onChange={(e) => setOrderForm({ ...orderForm, note: e.target.value })} className={inputCls} placeholder="Sans piment, cuisson, allergies…" /></div>
                  </div>
                  {orderMsg && <p className="mt-4 rounded-xl bg-[#F7E0D2] px-4 py-3 text-[14.5px] text-[var(--terra-dark)]">{orderMsg}</p>}
                  <button disabled={orderBusy} onClick={submitOrder} className="mt-5 w-full rounded-full bg-[var(--terra)] py-3.5 font-semibold text-white hover:bg-[var(--terra-dark)] disabled:opacity-60">
                    {orderBusy ? "Envoi de la commande…" : `Confirmer la commande · ${total} DH`}
                  </button>
                  <a href={`${WA}?text=${waOrderText}`} target="_blank" rel="noopener" className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 font-semibold text-[#0B3D20]">
                    <MessageCircle size={18} /> Commander directement sur WhatsApp
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Lightbox galerie */}
      {lightbox !== null && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 pt-[max(1rem,var(--safe-area-inset-top))]" role="dialog" aria-label={GALLERY[lightbox].title}>
          <div className="flex min-h-full flex-col items-center justify-center p-4 pb-8">
            <img src={GALLERY[lightbox].src} alt={GALLERY[lightbox].title} className="max-h-[calc(100dvh-var(--safe-area-inset-top)-6rem)] w-auto max-w-full rounded-2xl object-contain" />
            <p className="mt-4 text-center text-white">
              <span className="font-display text-[24px] font-semibold">{GALLERY[lightbox].title}</span>
              <span className="block text-white/75">{GALLERY[lightbox].sub}</span>
            </p>
            <div className="mt-4 flex gap-2.5">
              <button onClick={() => setLightbox((lightbox + GALLERY.length - 1) % GALLERY.length)} className="rounded-full bg-white/15 px-5 py-2.5 font-medium text-white hover:bg-white/25">Précédente</button>
              <button onClick={() => setLightbox(null)} className="rounded-full bg-white px-5 py-2.5 font-semibold text-black">Fermer</button>
              <button onClick={() => setLightbox((lightbox + 1) % GALLERY.length)} className="rounded-full bg-white/15 px-5 py-2.5 font-medium text-white hover:bg-white/25">Suivante</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
