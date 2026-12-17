import { useEffect, useMemo, useState } from "react";
import {
  Flame, Star, MapPin, Phone, Clock, ShoppingBag, Search, Plus, Minus, X,
  MessageCircle, CalendarCheck, Leaf, Moon, Sun, Truck, UtensilsCrossed,
  ChevronDown, Check, Trash2, Navigation, ShieldCheck, Sparkles
} from "lucide-react";

function InstagramIcon({ size = 19, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
import heroImg from "./assets/0dd18628067fba07-image_20261217_102255.webp";
import poulpeImg from "./assets/5dcffb1806a72e37-image_20261217_102257.webp";
import keftaImg from "./assets/3cb887ca2d0831ee-image_20261217_102253.webp";
import burgerImg from "./assets/9cc10a65adea3301-image_20261217_102253_1.webp";

const PHONE_DISPLAY = "06 79 52 32 57";
const WA = "212679523257";
const ADDRESS = "Local 18 Im F, Rue de l'Hôtel de Ville, Agadir 80000, Maroc";
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Ma+Po%C3%AAle+Smoke+House%2C+Rue+de+l%27H%C3%B4tel+de+Ville%2C+Agadir%2C+Maroc";

type Item = { id: string; name: string; price: number; cat: string; desc: string; tag?: string; img?: string };
const MENU: Item[] = [
  { id: "poulpe", name: "Poulpe Fumé & Grillé", price: 89, cat: "Grillades Smoke House", desc: "Poulpe tendre fumé au bois puis grillé à la braise, sauce verte aux herbes, légumes rôtis.", tag: "Signature", img: poulpeImg },
  { id: "kefta", name: "Brochettes Kefta Grillées", price: 85, cat: "Grillades Smoke House", desc: "Kefta de bœuf épicée grillée au charbon, riz parfumé, frites maison et sauces.", tag: "Best-seller", img: keftaImg },
  { id: "poulet-broch", name: "Brochettes Poulet Grillé", price: 75, cat: "Grillades Smoke House", desc: "Poulet mariné aux herbes et citron, grillé à la braise, accompagnement au choix.", tag: "Suggestion du chef" },
  { id: "terre-mer", name: "Brochettes Mixtes / Terre & Mer", price: 120, cat: "Grillades Smoke House", desc: "Surf and turf : viandes grillées et fruits de mer fumés, beurre aux herbes.", tag: "À partager" },
  { id: "cote-boeuf", name: "Côte de Bœuf Fumée au Bois", price: 180, cat: "Grillades Smoke House", desc: "Pièce généreuse fumée lentement au bois, finition au charbon, jus corsé.", tag: "Smoke House" },
  { id: "poulet-herbes", name: "Poulet Grillé Sauce Herbes", price: 79, cat: "Grillades Smoke House", desc: "Poulet grillé au charbon, sauce crémeuse aux herbes fraîches, légumes du marché.", tag: "Suggestion du chef" },
  { id: "pizza-ma-poele", name: "Pizza Ma Poêle", price: 90, cat: "Pizzas", desc: "La spéciale de la maison au feu de bois, garniture généreuse de la smoke house.", tag: "Signature" },
  { id: "pizza-4saisons", name: "Pizza 4 Saisons", price: 85, cat: "Pizzas", desc: "Quatre garnitures en une, pâte fine croustillante cuite au feu de bois." },
  { id: "pizza-margherita", name: "Pizza Margherita", price: 49, cat: "Pizzas", desc: "Tomate, mozzarella fondante, basilic frais, pâte au feu de bois." },
  { id: "my-pan-burger", name: "My Pan Burger", price: 75, cat: "Burgers", desc: "Le burger signature servi à la poêle, steak au charbon, fromage fondu, frites.", tag: "Signature", img: burgerImg },
  { id: "cheese-burger", name: "Cheese Burger au Charbon", price: 45, cat: "Burgers", desc: "Steak grillé au charbon, cheddar, crudités fraîches, sauce maison." },
  { id: "pates", name: "Pâtes Fraîches Forestière / Carbonara / Bolognaise", price: 50, cat: "Pâtes", desc: "Pâtes fraîches, au choix : forestière aux champignons, carbonara ou bolognaise.", tag: "Au choix" },
  { id: "salade-mer", name: "Salade Fruits de Mer", price: 79, cat: "Salades", desc: "Fruits de mer, crudités croquantes, vinaigrette citronnée aux herbes." },
  { id: "salade-italienne", name: "Salade Italienne", price: 55, cat: "Salades", desc: "Mozzarella, tomates, olives, roquette et touche d'huile d'olive." },
  { id: "jus-detox", name: "Jus Green Detox", price: 40, cat: "Jus & Boissons", desc: "Jus vert frais et léger, pressé minute pour accompagner les grillades.", tag: "Frais" },
  { id: "jus-frais", name: "Jus Frais Orange ou Carottes", price: 30, cat: "Jus & Boissons", desc: "Orange pressée ou carottes fraîches, 100 % naturel, sans sucre ajouté." },
];
const CATS = ["Tout", ...Array.from(new Set(MENU.map(m => m.cat)))];

const BASE_REVIEWS = [
  { name: "Client Google", stars: 5, text: "Le poulpe fumé puis grillé est la star de la carte : tendre, parfumé, avec une sauce aux herbes qui relève tout.", topic: "Poulpe fumé" },
  { name: "Cliente Google", stars: 5, text: "Brochettes kefta excellentes, bien grillées au charbon, portions généreuses avec riz et frites. On y retourne.", topic: "Kefta" },
  { name: "Client Google", stars: 5, text: "Qualité constante, produits frais et cuisson maîtrisée. Le goût du bois et de la braise fait la différence.", topic: "Qualité" },
  { name: "Cliente Google", stars: 5, text: "Salle propre, terrasse agréable et service souriant même tard le soir. Ambiance simple et chaleureuse.", topic: "Propreté & service" },
  { name: "Client Google", stars: 4, text: "Très bon rapport qualité-prix pour Agadir : pizzas au feu de bois et burgers au charbon à prix doux.", topic: "Prix" },
  { name: "Cliente Google", stars: 5, text: "Accueil rapide, jus frais pressés minute et plats servis chauds. Parfait en famille, halal et sans alcool.", topic: "Service" },
];

async function api(action: string, args: Record<string, unknown>) {
  const collection = String(args.collection || "default");
  const key = `mapoele_${collection}`;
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
    const records = readAll();
    const record = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      value: args.value,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify([record, ...records]));
    return record;
  }
  throw new Error("Action non supportée");
}
function isOpenNow(d = new Date()) {
  const mins = d.getHours() * 60 + d.getMinutes();
  return mins >= 12 * 60 + 30 || mins < 60; // 12h30 -> 01h00
}
function Stars({ n, size = 16 }: { n: number; size?: number }) {
  return <span className="inline-flex gap-0.5" aria-label={`${n} étoiles`}>{[1, 2, 3, 4, 5].map(i => <Star key={i} size={size} className={i <= n ? "fill-[var(--ember2)] text-[var(--ember2)]" : "text-white/25"} />)}</span>;
}

export default function App() {
  const [cat, setCat] = useState("Tout");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [delivery, setDelivery] = useState(true);
  const [orderName, setOrderName] = useState(""); const [orderPhone, setOrderPhone] = useState(""); const [orderAddr, setOrderAddr] = useState(""); const [orderNote, setOrderNote] = useState("");
  const [open, setOpen] = useState(isOpenNow());
  const [faq, setFaq] = useState(0);
  const [lightbox, setLightbox] = useState<string | null>(null);

  // forms
  const [resa, setResa] = useState({ name: "", phone: "", date: "", time: "20:00", guests: "2", note: "" });
  const [resaMsg, setResaMsg] = useState(""); const [resaBusy, setResaBusy] = useState(false);
  const [review, setReview] = useState({ name: "", stars: 5, text: "" });
  const [reviewMsg, setReviewMsg] = useState(""); const [reviewBusy, setReviewBusy] = useState(false);
  const [savedReviews, setSavedReviews] = useState<any[]>([]);
  const [contact, setContact] = useState({ name: "", phone: "", subject: "Question", message: "" });
  const [contactMsg, setContactMsg] = useState(""); const [contactBusy, setContactBusy] = useState(false);

  useEffect(() => { const t = setInterval(() => setOpen(isOpenNow()), 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    (async () => {
      try { const data = await api("records.list", { collection: "reviews" }); setSavedReviews((data.records || []).map((r: any) => r.value)); } catch { }
    })();
  }, []);

  const allReviews = [...savedReviews, ...BASE_REVIEWS];
  const totalReviews = allReviews.length;
  const avgRating = (allReviews.reduce((s, r) => s + (r.stars || 5), 0) / totalReviews).toFixed(1).replace(".", ",");

  const filtered = MENU.filter(m => (cat === "Tout" || m.cat === cat) && (m.name + " " + m.desc + " " + m.cat).toLowerCase().includes(query.toLowerCase()));
  const cartItems = Object.entries(cart).map(([id, qty]) => ({ item: MENU.find(m => m.id === id)!, qty })).filter(x => x.item && x.qty > 0);
  const subtotal = cartItems.reduce((s, x) => s + x.item.price * x.qty, 0);
  const deliveryFee = delivery ? (subtotal >= 200 || subtotal === 0 ? 0 : 15) : 0;
  const total = subtotal + deliveryFee;
  const cartCount = cartItems.reduce((s, x) => s + x.qty, 0);
  const add = (id: string) => setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const dec = (id: string) => setCart(c => ({ ...c, [id]: Math.max(0, (c[id] || 0) - 1) }));

  const waOrder = useMemo(() => {
    const lines = [`Bonjour Ma Poêle Smoke House, je souhaite commander :`, ...cartItems.map(x => `• ${x.qty} × ${x.item.name} — ${x.item.price * x.qty} DH`),
      `Sous-total : ${subtotal} DH`, delivery ? `Livraison : ${deliveryFee === 0 ? "offerte" : deliveryFee + " DH"}` : "À emporter / sur place", `Total : ${total} DH`];
    if (orderName) lines.push(`Nom : ${orderName}`); if (orderPhone) lines.push(`Téléphone : ${orderPhone}`);
    if (delivery && orderAddr) lines.push(`Adresse : ${orderAddr}`); if (orderNote) lines.push(`Note : ${orderNote}`);
    return `https://wa.me/${WA}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [cartItems, subtotal, deliveryFee, total, delivery, orderName, orderPhone, orderAddr, orderNote]);

  async function submitResa(e: any) {
    e.preventDefault(); setResaBusy(true); setResaMsg("");
    try {
      await api("records.create", { collection: "reservations", value: { ...resa, created: new Date().toISOString() } });
      setResaMsg(`Merci ${resa.name} ! Votre demande pour ${resa.guests} personne(s) le ${resa.date} à ${resa.time} est bien enregistrée. Nous vous confirmerons au ${resa.phone}.`);
      setResa({ name: "", phone: "", date: "", time: "20:00", guests: "2", note: "" });
    } catch (err: any) { setResaMsg("⚠ " + err.message + " Vous pouvez aussi réserver par WhatsApp au " + PHONE_DISPLAY + "."); }
    setResaBusy(false);
  }
  async function submitReview(e: any) {
    e.preventDefault(); setReviewBusy(true); setReviewMsg("");
    try {
      const rec = await api("records.create", { collection: "reviews", value: { ...review, topic: "Avis client" } });
      setSavedReviews(s => [rec.value, ...s]); setReviewMsg("Merci ! Votre avis est publié ci-dessous."); setReview({ name: "", stars: 5, text: "" });
    } catch (err: any) { setReviewMsg("⚠ " + err.message); }
    setReviewBusy(false);
  }
  async function submitContact(e: any) {
    e.preventDefault(); setContactBusy(true); setContactMsg("");
    try {
      await api("records.create", { collection: "messages", value: { ...contact, created: new Date().toISOString() } });
      setContactMsg("Message bien enregistré. L'équipe vous répondra très vite — ou joignez-nous directement sur WhatsApp.");
      setContact({ name: "", phone: "", subject: "Question", message: "" });
    } catch (err: any) { setContactMsg("⚠ " + err.message); }
    setContactBusy(false);
  }

  const inputCls = "w-full rounded-xl border border-[var(--line)] bg-black/40 px-4 py-3 text-[var(--cream)] placeholder:text-[var(--muted)]/60";
  const labelCls = "block text-xs font-bold uppercase tracking-widest text-[var(--muted)] mb-1.5";

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--char)]" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>

      {/* NAV */}
      <header data-safe-area-sticky-top className="sticky z-40 border-b border-[var(--line)] bg-[#14100d]/92 backdrop-blur" style={{ top: "var(--safe-area-inset-top)" }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--ember)] text-white"><Flame size={22} /></span>
            <span className="leading-none">
              <span className="font-display block text-xl font-700 font-bold uppercase tracking-wide">Ma Poêle 5</span>
              <span className="text-[10px] font-bold uppercase tracking-[.25em] text-[var(--ember2)]">Smoke House · Agadir</span>
            </span>
          </a>
          <nav className="order-3 flex w-full gap-4 overflow-x-auto no-scrollbar text-sm font-semibold text-[var(--cream2)] lg:order-2 lg:w-auto lg:flex-1 lg:justify-center">
            {[["Menu", "#menu"], ["Signatures", "#signatures"], ["Avis", "#avis"], ["Galerie", "#galerie"], ["Nous trouver", "#lieu"], ["FAQ", "#faq"]].map(([l, h]) => (
              <a key={h} href={h} className="whitespace-nowrap py-1 hover:text-[var(--ember2)]">{l}</a>))}
          </nav>
          <div className="order-2 ml-auto flex items-center gap-2 lg:order-3 lg:ml-0">
            <span className={`hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold sm:inline-flex ${open ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"}`}>
              <span className={`h-2 w-2 rounded-full ${open ? "bg-emerald-400" : "bg-red-400"}`} />{open ? "Ouvert · jusqu'à 1h" : "Fermé · ouvre 12h30"}
            </span>
            <a href="#reservation" className="hidden rounded-full border border-[var(--ember)] px-4 py-2 text-sm font-bold text-[var(--ember2)] hover:bg-[var(--ember)] hover:text-white md:block">Réserver</a>
            <button onClick={() => setCartOpen(true)} className="relative inline-flex items-center gap-2 rounded-full bg-[var(--ember)] px-4 py-2 text-sm font-bold text-white hover:bg-[#ff7d33]" aria-label="Ouvrir le panier">
              <ShoppingBag size={18} /> <span className="hidden sm:inline">Panier</span>
              {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-xs font-black text-[var(--ember)]">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="top" className="relative">
        <img src={heroImg} alt="Grillades à la braise chez Ma Poêle Smoke House" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--char)] via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pt-24 lg:pb-24">
          <p className="inline-flex flex-wrap items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-sm font-bold backdrop-blur">
            <Stars n={5} /> {avgRating}/5 · {totalReviews} avis
          </p>
          <h1 className="font-display mt-5 max-w-3xl text-[clamp(2.6rem,9vw,5.5rem)] font-bold uppercase leading-[.95]">
            Le feu, la fumée,<br /><span className="text-[var(--ember)]">la braise</span> d'Agadir
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--cream2)] sm:text-lg">
            Grillades au charbon et fumées au bois, pizzas au feu de bois, pâtes fraîches et burgers —
            cuisine italienne, française et américaine, halal et sans alcool, tous les jours jusqu'à 1h du matin.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#menu" className="rounded-full bg-[var(--ember)] px-7 py-3.5 font-bold text-white hover:bg-[#ff7d33]">Voir le menu</a>
            <a href="#reservation" className="rounded-full bg-[var(--cream)] px-7 py-3.5 font-bold text-[var(--char)] hover:bg-white">Réserver une table</a>
            <a href={`https://wa.me/${WA}?text=${encodeURIComponent("Bonjour Ma Poêle Smoke House, je souhaite commander / réserver.")}`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[var(--green)] px-7 py-3.5 font-bold text-[#07351a] hover:brightness-110"><MessageCircle size={19} /> WhatsApp</a>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-[var(--cream2)]">
            <span className="inline-flex items-center gap-1.5"><MapPin size={16} className="text-[var(--ember2)]" /> Rue de l'Hôtel de Ville, Agadir</span>
            <span className="inline-flex items-center gap-1.5"><Clock size={16} className="text-[var(--ember2)]" /> Tous les jours 12h30 – 01h00</span>
            <span className="inline-flex items-center gap-1.5"><Phone size={16} className="text-[var(--ember2)]" /> {PHONE_DISPLAY}</span>
          </div>
        </div>
      </section>

      {/* POINTS FORTS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1.4fr] lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(1.9rem,5vw,3rem)] font-bold uppercase leading-tight">Une smoke house,<br />une poêle, <span className="text-[var(--ember)]">un feu</span></h2>
            <p className="mt-4 leading-relaxed text-[var(--muted)]">
              Au cœur d'Agadir, Ma Poêle fait dialoguer la braise et le fumage au bois avec les grandes
              assiettes italiennes, françaises et américaines. Poulpe fumé signature, brochettes kefta,
              terre &amp; mer, pizzas au feu de bois : des produits frais, des prix doux et une petite
              terrasse pour profiter des soirées gadiries — en salle, à emporter ou en livraison.
            </p>
            <a href="#signatures" className="mt-5 inline-block font-bold text-[var(--ember2)] underline underline-offset-4">Découvrir les plats signatures →</a>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              [Flame, "Charbon vif", "Grillades saisies à la braise"],
              [Sparkles, "Fumé au bois", "Fumage lent, goût profond"],
              [ShieldCheck, "Halal", "Viandes halal, sans alcool"],
              [Sun, "Petite terrasse", "Dehors, au calme du centre"],
              [Moon, "Jusqu'à 1h", "Tous les jours, tard le soir"],
              [Truck, "Livraison", "Et à emporter, via WhatsApp"],
            ].map(([Icon, t, d]: any) => (
              <div key={t} className="rounded-2xl border border-[var(--line)] bg-[var(--char2)] p-4">
                <Icon size={24} className="text-[var(--ember)]" />
                <p className="mt-2.5 font-bold">{t}</p><p className="mt-0.5 text-sm text-[var(--muted)]">{d}</p>
              </div>))}
          </div>
        </div>
      </section>

      {/* SIGNATURES */}
      <section id="signatures" className="border-y border-[var(--line)] bg-[var(--char2)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 id="galerie" className="font-display text-[clamp(1.9rem,5vw,3rem)] font-bold uppercase">Plats <span className="text-[var(--ember)]">signatures</span></h2>
          <p className="mt-2 text-[var(--muted)]">En images : touchez une photo pour l'agrandir.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {MENU.filter(m => ["poulpe", "kefta", "my-pan-burger"].includes(m.id)).map(m => (
              <article key={m.id} className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--char)]">
                <button onClick={() => m.img && setLightbox(m.img)} className="block w-full" aria-label={`Agrandir la photo : ${m.name}`}>
                  <img src={m.img} alt={m.name} className="h-56 w-full object-cover" />
                </button>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold uppercase leading-tight">{m.name}</h3>
                    <span className="shrink-0 rounded-full bg-[var(--ember)] px-3 py-1 font-black text-white">{m.price} DH</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{m.desc}</p>
                  <button onClick={() => { add(m.id); setCartOpen(true); }} className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--ember)] px-5 py-2.5 text-sm font-bold text-[var(--ember2)] hover:bg-[var(--ember)] hover:text-white"><Plus size={16} /> Ajouter au panier</button>
                </div>
              </article>))}
          </div>
        </div>
      </section>

      {/* MENU */}
      <section id="menu" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[clamp(1.9rem,5vw,3rem)] font-bold uppercase">Le menu</h2>
            <p className="mt-1 text-[var(--muted)]">Prix en dirhams (DH). Ajoutez vos plats, puis envoyez la commande sur WhatsApp.</p>
          </div>
          <label className="relative w-full sm:w-72">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher un plat…" className={inputCls + " pl-10"} aria-label="Rechercher un plat" />
          </label>
        </div>
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${cat === c ? "bg-[var(--ember)] text-white" : "border border-[var(--line)] bg-[var(--char2)] text-[var(--cream2)] hover:border-[var(--ember)]"}`}>{c}</button>))}
        </div>
        {filtered.length === 0
          ? <p className="mt-10 rounded-2xl border border-[var(--line)] bg-[var(--char2)] p-6 text-center text-[var(--muted)]">Aucun plat ne correspond à « {query} ». Essayez « poulpe », « pizza » ou « jus ».</p>
          : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map(m => (
              <article key={m.id} className="flex flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--char2)]">
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-bold leading-snug [overflow-wrap:anywhere]">{m.name}</h3>
                    <span className="shrink-0 font-display text-lg font-bold text-[var(--ember2)]">{m.price} DH</span>
                  </div>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{m.cat}{m.tag ? ` · ${m.tag}` : ""}</p>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted)]">{m.desc}</p>
                  <div className="mt-4 flex items-center justify-between">
                    {cart[m.id]
                      ? <span className="inline-flex items-center gap-3 rounded-full border border-[var(--ember)] px-2 py-1">
                        <button onClick={() => dec(m.id)} aria-label={`Retirer un ${m.name}`} className="grid h-8 w-8 place-items-center rounded-full hover:bg-[var(--ember)] hover:text-white"><Minus size={16} /></button>
                        <b>{cart[m.id]}</b>
                        <button onClick={() => add(m.id)} aria-label={`Ajouter un ${m.name}`} className="grid h-8 w-8 place-items-center rounded-full hover:bg-[var(--ember)] hover:text-white"><Plus size={16} /></button>
                      </span>
                      : <span className="text-sm text-[var(--muted)]"> </span>}
                    <button onClick={() => add(m.id)} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ember)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#ff7d33]"><Plus size={16} /> Ajouter</button>
                  </div>
                </div>
              </article>))}
          </div>}
        {cartCount > 0 && (
          <button onClick={() => setCartOpen(true)} className="sticky bottom-24 z-30 mx-auto mt-8 flex items-center gap-3 rounded-full bg-[var(--cream)] px-6 py-3.5 font-black text-[var(--char)] shadow-2xl lg:bottom-6">
            <ShoppingBag size={19} /> Voir le panier · {cartCount} article{cartCount > 1 ? "s" : ""} · {subtotal} DH
          </button>)}
      </section>

      {/* RESERVATION */}
      <section id="reservation" className="border-y border-[var(--line)] bg-[var(--char2)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[clamp(1.9rem,5vw,3rem)] font-bold uppercase leading-tight">Réserver<br /><span className="text-[var(--ember)]">une table</span></h2>
            <p className="mt-4 max-w-md leading-relaxed text-[var(--muted)]">
              Salle ou petite terrasse, déjeuner ou dîner tardif jusqu'à 1h : laissez votre demande,
              elle est enregistrée et l'équipe vous confirme par téléphone.
            </p>
            <ul className="mt-6 space-y-3 text-[var(--cream2)]">
              <li className="flex gap-2.5"><CalendarCheck className="shrink-0 text-[var(--ember)]" /> Tous les jours, 12h30 – 01h00</li>
              <li className="flex gap-2.5"><UtensilsCrossed className="shrink-0 text-[var(--ember)]" /> Groupes et familles bienvenus</li>
              <li className="flex gap-2.5"><Phone className="shrink-0 text-[var(--ember)]" /> Ou directement au {PHONE_DISPLAY}</li>
            </ul>
          </div>
          <form onSubmit={submitResa} className="rounded-3xl border border-[var(--line)] bg-[var(--char)] p-5 sm:p-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className={labelCls} htmlFor="r-name">Nom *</label><input id="r-name" required value={resa.name} onChange={e => setResa({ ...resa, name: e.target.value })} placeholder="Votre nom" className={inputCls} /></div>
              <div><label className={labelCls} htmlFor="r-phone">Téléphone *</label><input id="r-phone" required type="tel" value={resa.phone} onChange={e => setResa({ ...resa, phone: e.target.value })} placeholder="06 XX XX XX XX" className={inputCls} /></div>
              <div><label className={labelCls} htmlFor="r-date">Date *</label><input id="r-date" required type="date" value={resa.date} onChange={e => setResa({ ...resa, date: e.target.value })} className={inputCls} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={labelCls} htmlFor="r-time">Heure</label><input id="r-time" type="time" value={resa.time} onChange={e => setResa({ ...resa, time: e.target.value })} className={inputCls} /></div>
                <div><label className={labelCls} htmlFor="r-guests">Personnes</label>
                  <select id="r-guests" value={resa.guests} onChange={e => setResa({ ...resa, guests: e.target.value })} className={inputCls}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n}{n === 8 ? "+" : ""}</option>)}
                  </select></div>
              </div>
              <div className="sm:col-span-2"><label className={labelCls} htmlFor="r-note">Demande particulière</label>
                <textarea id="r-note" rows={2} value={resa.note} onChange={e => setResa({ ...resa, note: e.target.value })} placeholder="Terrasse, anniversaire, chaise bébé…" className={inputCls} /></div>
            </div>
            <button disabled={resaBusy} className="mt-5 w-full rounded-full bg-[var(--ember)] py-3.5 font-bold text-white hover:bg-[#ff7d33] disabled:opacity-60">{resaBusy ? "Envoi…" : "Envoyer ma réservation"}</button>
            {resaMsg && <p className="mt-4 flex gap-2 rounded-2xl bg-emerald-500/10 p-4 text-sm leading-relaxed text-emerald-200"><Check className="shrink-0" />{resaMsg}</p>}
          </form>
        </div>
      </section>

      {/* AVIS */}
      <section id="avis" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-[clamp(1.9rem,5vw,3rem)] font-bold uppercase">Ce qu'en disent <span className="text-[var(--ember)]">les clients</span></h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-[320px_1fr]">
          <div className="h-fit rounded-3xl border border-[var(--line)] bg-[var(--char2)] p-6 text-center">
            <p className="font-display text-6xl font-bold">{avgRating}</p>
            <div className="mt-2 flex justify-center"><Stars n={5} size={20} /></div>
            <p className="mt-2 text-sm text-[var(--muted)]">{totalReviews} avis</p>
            <div className="mt-5 space-y-2 text-left text-sm">
              {[[5, 86], [4, 10], [3, 2], [2, 1], [1, 1]].map(([s, p]) => (
                <div key={s} className="flex items-center gap-2"><span className="w-6 font-bold">{s}★</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-[var(--ember)]" style={{ width: p + "%" }} /></span>
                  <span className="w-9 text-right text-[var(--muted)]">{p} %</span></div>))}
            </div>
          </div>
          <div>
            <div className="grid gap-4 sm:grid-cols-2">
              {allReviews.slice(0, 8).map((r, i) => (
                <article key={i} className="rounded-3xl border border-[var(--line)] bg-[var(--char2)] p-5">
                  <div className="flex items-center justify-between gap-2"><Stars n={r.stars || 5} /><span className="rounded-full bg-[var(--ember)]/15 px-2.5 py-1 text-xs font-bold text-[var(--ember2)]">{r.topic || "Avis client"}</span></div>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--cream2)] [overflow-wrap:anywhere]">« {r.text} »</p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[var(--muted)] [overflow-wrap:anywhere]">{r.name}</p>
                </article>))}
            </div>
            <form onSubmit={submitReview} className="mt-5 rounded-3xl border border-[var(--line)] bg-[var(--char2)] p-5 sm:p-6">
              <h3 className="font-display text-xl font-semibold uppercase">Laisser un avis</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
                <div><label className={labelCls} htmlFor="av-name">Votre prénom *</label><input id="av-name" required value={review.name} onChange={e => setReview({ ...review, name: e.target.value })} placeholder="Prénom" className={inputCls} /></div>
                <div><span className={labelCls}>Votre note</span>
                  <span className="flex gap-1 pt-1">{[1, 2, 3, 4, 5].map(n => (
                    <button type="button" key={n} onClick={() => setReview({ ...review, stars: n })} aria-label={`${n} étoile${n > 1 ? "s" : ""}`}>
                      <Star size={28} className={n <= review.stars ? "fill-[var(--ember2)] text-[var(--ember2)]" : "text-white/25"} /></button>))}</span></div>
              </div>
              <div className="mt-4"><label className={labelCls} htmlFor="av-text">Votre avis *</label>
                <textarea id="av-text" required rows={3} value={review.text} onChange={e => setReview({ ...review, text: e.target.value })} placeholder="Le poulpe, les brochettes, l'accueil…" className={inputCls} /></div>
              <button disabled={reviewBusy} className="mt-4 rounded-full bg-[var(--ember)] px-7 py-3 font-bold text-white hover:bg-[#ff7d33] disabled:opacity-60">{reviewBusy ? "Publication…" : "Publier mon avis"}</button>
              {reviewMsg && <p className="mt-3 text-sm text-emerald-300">{reviewMsg}</p>}
            </form>
          </div>
        </div>
      </section>

      {/* GALERIE INSTAGRAM */}
      <section className="border-y border-[var(--line)] bg-[var(--char2)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-10 sm:px-6">
          <div>
            <h2 className="font-display text-[clamp(1.6rem,4vw,2.4rem)] font-bold uppercase">La galerie continue sur Instagram</h2>
            <p className="mt-1 text-[var(--muted)]">Grillades du jour, poulpe fumé et coulisses de la braise, en photos et vidéos.</p>
          </div>
          <a href="https://www.instagram.com/mapoele.agadir" target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[var(--ember)] px-6 py-3.5 font-bold text-white hover:bg-[#ff7d33]"><InstagramIcon size={19} /> @mapoele.agadir</a>
        </div>
      </section>

      {/* LIEU + HORAIRES + CONTACT */}
      <section id="lieu" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-[clamp(1.9rem,5vw,3rem)] font-bold uppercase">Nous <span className="text-[var(--ember)]">trouver</span></h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <div className="rounded-3xl border border-[var(--line)] bg-[var(--char2)] p-6">
            <MapPin className="text-[var(--ember)]" size={26} />
            <h3 className="mt-3 font-bold">Adresse</h3>
            <p className="mt-1.5 leading-relaxed text-[var(--muted)]">Ma Poêle Smoke House<br />{ADDRESS}</p>
            <a href={MAPS_URL} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--ember)] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#ff7d33]"><Navigation size={16} /> Itinéraire Google Maps</a>
            <div className="mt-5 space-y-2 border-t border-[var(--line)] pt-4 text-sm">
              <a href={`tel:+${WA}`} className="flex items-center gap-2 font-semibold hover:text-[var(--ember2)]"><Phone size={16} className="text-[var(--ember)]" /> {PHONE_DISPLAY}</a>
              <a href="https://www.instagram.com/mapoele.agadir" target="_blank" rel="noopener" className="flex items-center gap-2 font-semibold hover:text-[var(--ember2)]"><InstagramIcon size={16} className="text-[var(--ember)]" /> @mapoele.agadir</a>
            </div>
          </div>
          <div className="rounded-3xl border border-[var(--line)] bg-[var(--char2)] p-6">
            <Clock className="text-[var(--ember)]" size={26} />
            <h3 className="mt-3 font-bold">Horaires</h3>
            <p className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold ${open ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"}`}>
              <span className={`h-2 w-2 rounded-full ${open ? "bg-emerald-400" : "bg-red-400"}`} />{open ? "Ouvert maintenant" : "Fermé pour le moment"}
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              {["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"].map((d, i) => (
                <li key={d} className={`flex justify-between border-b border-[var(--line)] pb-2 ${i === (new Date().getDay() + 6) % 7 ? "font-black text-[var(--ember2)]" : "text-[var(--muted)]"}`}>
                  <span>{d}{i === (new Date().getDay() + 6) % 7 ? " · aujourd'hui" : ""}</span><span>12h30 – 01h00</span></li>))}
            </ul>
            <p className="mt-3 flex items-center gap-2 text-sm text-[var(--muted)]"><Leaf size={16} className="text-emerald-400" /> Halal · sans alcool · terrasse · livraison & à emporter</p>
          </div>
          <form onSubmit={submitContact} className="rounded-3xl border border-[var(--line)] bg-[var(--char2)] p-6">
            <MessageCircle className="text-[var(--ember)]" size={26} />
            <h3 className="mt-3 font-bold">Nous écrire</h3>
            <div className="mt-4 space-y-3">
              <input required value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} placeholder="Votre nom *" aria-label="Votre nom" className={inputCls} />
              <input value={contact.phone} onChange={e => setContact({ ...contact, phone: e.target.value })} placeholder="Téléphone (pour vous répondre)" aria-label="Téléphone" type="tel" className={inputCls} />
              <select value={contact.subject} onChange={e => setContact({ ...contact, subject: e.target.value })} aria-label="Sujet" className={inputCls}>
                {["Question", "Événement / groupe", "Livraison", "Autre"].map(s => <option key={s}>{s}</option>)}
              </select>
              <textarea required rows={3} value={contact.message} onChange={e => setContact({ ...contact, message: e.target.value })} placeholder="Votre message *" aria-label="Votre message" className={inputCls} />
            </div>
            <button disabled={contactBusy} className="mt-4 w-full rounded-full bg-[var(--ember)] py-3 font-bold text-white hover:bg-[#ff7d33] disabled:opacity-60">{contactBusy ? "Envoi…" : "Envoyer le message"}</button>
            {contactMsg && <p className="mt-3 text-sm leading-relaxed text-emerald-300">{contactMsg}</p>}
          </form>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-[var(--line)] bg-[var(--char2)]">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-center text-[clamp(1.9rem,5vw,3rem)] font-bold uppercase">Questions fréquentes</h2>
          <div className="mt-8 space-y-3">
            {[
              ["Quels sont les horaires ?", "Ma Poêle Smoke House est ouvert tous les jours de 12h30 à 01h00 du matin, déjeuner comme dîner tardif."],
              ["La cuisine est-elle halal ? Servez-vous de l'alcool ?", "Oui, la viande est halal et le restaurant est sans alcool. Jus frais et detox pressés minute accompagnent les grillades."],
              ["Peut-on commander en livraison ou à emporter ?", "Oui : composez votre panier sur ce site puis envoyez la commande sur WhatsApp au " + PHONE_DISPLAY + ". Livraison 15 DH, offerte dès 200 DH d'achat."],
              ["Faut-il réserver ?", "Ce n'est pas obligatoire, mais recommandé le soir et le week-end, surtout pour la terrasse. Utilisez le formulaire de réservation ou WhatsApp."],
              ["Quelles sont les spécialités ?", "Le poulpe fumé et grillé, les brochettes kefta et poulet, le terre & mer, les pizzas au feu de bois, les pâtes fraîches et les burgers au charbon."],
              ["Où se trouve le restaurant ?", "Local 18 Im F, Rue de l'Hôtel de Ville, à Agadir (80000), en plein centre. Le bouton « Itinéraire Google Maps » ci-dessus vous y mène."],
            ].map(([q, a], i) => (
              <div key={q} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--char)]">
                <button onClick={() => setFaq(faq === i ? -1 : i)} className="flex w-full items-center justify-between gap-3 p-5 text-left font-bold" aria-expanded={faq === i}>
                  {q}<ChevronDown className={`shrink-0 text-[var(--ember)] transition ${faq === i ? "rotate-180" : ""}`} />
                </button>
                {faq === i && <p className="px-5 pb-5 leading-relaxed text-[var(--muted)]">{a}</p>}
              </div>))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--line)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-[var(--muted)] sm:px-6">
          <p><b className="font-display uppercase text-[var(--cream)]">Ma Poêle Smoke House</b> · {ADDRESS}</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <a href={`tel:+${WA}`} className="hover:text-[var(--ember2)]">{PHONE_DISPLAY}</a>
            <a href="https://www.instagram.com/mapoele.agadir" target="_blank" rel="noopener" className="hover:text-[var(--ember2)]">@mapoele.agadir</a>
            <span>12h30 – 01h00, tous les jours</span>
          </p>
        </div>
      </footer>

      {/* WHATSAPP FLOTTANT */}
      <a href={`https://wa.me/${WA}?text=${encodeURIComponent("Bonjour Ma Poêle Smoke House !")}`} target="_blank" rel="noopener" aria-label="Discuter sur WhatsApp"
        className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[var(--green)] text-white shadow-2xl hover:brightness-110">
        <MessageCircle size={27} />
      </a>

      {/* PANIER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 pt-[max(1rem,var(--safe-area-inset-top))]">
          <div className="flex min-h-full items-end justify-center sm:items-center sm:p-4">
            <div className="max-h-none w-full max-w-lg rounded-t-3xl bg-[var(--char2)] p-5 pb-8 sm:rounded-3xl sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold uppercase">Votre panier</h2>
                <button onClick={() => setCartOpen(false)} aria-label="Fermer le panier" className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] hover:bg-[var(--ember)]"><X /></button>
              </div>
              {cartItems.length === 0
                ? <div className="py-10 text-center">
                  <ShoppingBag className="mx-auto text-[var(--muted)]" size={40} />
                  <p className="mt-3 text-[var(--muted)]">Votre panier est vide.</p>
                  <a href="#menu" onClick={() => setCartOpen(false)} className="mt-4 inline-block rounded-full bg-[var(--ember)] px-6 py-3 font-bold text-white">Découvrir le menu</a>
                </div>
                : <>
                  <ul className="mt-5 space-y-3">
                    {cartItems.map(({ item, qty }) => (
                      <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-[var(--char)] p-3.5">
                        <div className="min-w-0 flex-1">
                          <p className="font-bold leading-snug [overflow-wrap:anywhere]">{item.name}</p>
                          <p className="text-sm text-[var(--muted)]">{item.price} DH × {qty} = <b className="text-[var(--ember2)]">{item.price * qty} DH</b></p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-2">
                          <button onClick={() => dec(item.id)} aria-label="Diminuer" className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] hover:bg-[var(--ember)]"><Minus size={15} /></button>
                          <b className="w-5 text-center">{qty}</b>
                          <button onClick={() => add(item.id)} aria-label="Augmenter" className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] hover:bg-[var(--ember)]"><Plus size={15} /></button>
                        </span>
                        <button onClick={() => setCart(c => ({ ...c, [item.id]: 0 }))} aria-label={`Retirer ${item.name}`} className="shrink-0 text-[var(--muted)] hover:text-red-400"><Trash2 size={18} /></button>
                      </li>))}
                  </ul>
                  <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Mode de retrait">
                    <button onClick={() => setDelivery(true)} className={`rounded-full py-2.5 text-sm font-bold ${delivery ? "bg-[var(--ember)] text-white" : "border border-[var(--line)]"}`}>Livraison</button>
                    <button onClick={() => setDelivery(false)} className={`rounded-full py-2.5 text-sm font-bold ${!delivery ? "bg-[var(--ember)] text-white" : "border border-[var(--line)]"}`}>À emporter</button>
                  </div>
                  <div className="mt-4 space-y-3">
                    <input value={orderName} onChange={e => setOrderName(e.target.value)} placeholder="Votre nom" aria-label="Votre nom" className={inputCls} />
                    <input value={orderPhone} onChange={e => setOrderPhone(e.target.value)} placeholder="Téléphone" aria-label="Téléphone" type="tel" className={inputCls} />
                    {delivery && <input value={orderAddr} onChange={e => setOrderAddr(e.target.value)} placeholder="Adresse de livraison à Agadir" aria-label="Adresse de livraison" className={inputCls} />}
                    <input value={orderNote} onChange={e => setOrderNote(e.target.value)} placeholder="Note (cuisson, sans piment…)" aria-label="Note" className={inputCls} />
                  </div>
                  <dl className="mt-5 space-y-1.5 border-t border-[var(--line)] pt-4 text-sm">
                    <div className="flex justify-between"><dt className="text-[var(--muted)]">Sous-total</dt><dd className="font-bold">{subtotal} DH</dd></div>
                    <div className="flex justify-between"><dt className="text-[var(--muted)]">{delivery ? "Livraison" : "À emporter"}</dt><dd className="font-bold">{delivery ? (deliveryFee === 0 ? "Offerte 🎉" : deliveryFee + " DH") : "0 DH"}</dd></div>
                    {delivery && deliveryFee > 0 && <p className="text-xs text-[var(--muted)]">Plus que {200 - subtotal} DH pour la livraison offerte.</p>}
                    <div className="flex justify-between pt-1 text-lg"><dt className="font-black">Total</dt><dd className="font-display font-bold text-[var(--ember2)]">{total} DH</dd></div>
                  </dl>
                  <a href={waOrder} target="_blank" rel="noopener" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[var(--green)] py-4 font-black text-[#07351a] hover:brightness-110">
                    <MessageCircle /> Commander sur WhatsApp · {total} DH
                  </a>
                  <p className="mt-3 text-center text-xs text-[var(--muted)]">La commande s'ouvre préremplie dans WhatsApp, vers le {PHONE_DISPLAY}.</p>
                </>}
            </div>
          </div>
        </div>)}

      {/* LIGHTBOX */}
      {lightbox && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/92 pt-[max(1rem,var(--safe-area-inset-top))] pb-6" onClick={() => setLightbox(null)}>
          <div className="flex min-h-full flex-col items-center justify-center px-4">
            <img src={lightbox} alt="Photo du restaurant Ma Poêle Smoke House" className="max-h-[calc(100dvh-var(--safe-area-inset-top)-6rem)] w-auto max-w-full rounded-3xl object-contain" />
            <button className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--cream)] px-6 py-2.5 font-bold text-[var(--char)]"><X size={17} /> Fermer</button>
          </div>
        </div>)}
    </div>);
}
