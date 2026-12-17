import { useEffect, useMemo, useState } from "react";
import {
  Star, MapPin, Phone, Clock, Search, ShoppingBag, Plus, Minus, X, Trash2,
  CalendarDays, ChevronDown, UtensilsCrossed, Wine, ChefHat, Leaf,
  Navigation, MessageCircle, Check, Sparkles, Fish, Beef, CakeSlice, Soup,
} from "lucide-react";
import heroImg from "./assets/0dd18628067fba07-image_20261217_102255.webp";
import saintPierreImg from "./assets/5dcffb1806a72e37-image_20261217_102257.webp";
import canardImg from "./assets/3cb887ca2d0831ee-image_20261217_102253.webp";
import risottoImg from "./assets/9cc10a65adea3301-image_20261217_102253_1.webp";

const PHONE_DISPLAY = "06 25 99 64 18";
const WA = "https://wa.me/212625996418";
const ADDRESS = "Immeuble Hasna, Boulevard Hassan II, à côté du magasin Nicolas, Agadir 80000, Maroc";
const PLACE = { label: "L'Ardoise Gourmande", lat: 30.42342, lng: -9.60514 };
const MAPS_DIRECTIONS_URL = `https://www.google.com/maps/dir/?api=1&destination=${PLACE.lat},${PLACE.lng}`;

async function api(action: string, args: Record<string, unknown>) {
  const r = await fetch("actions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, args }),
  });
  const j = await r.json().catch(() => ({} as Record<string, unknown>));
  if (!r.ok || j.error) throw new Error((j.error as string) || "Service momentanément indisponible, réessayez ou appelez-nous.");
  return j.data;
}

/* ---------- Horaires & statut ---------- */
// index JS: 0 dimanche ... 6 samedi ; créneaux [début, fin] en heures décimales
const HOURS: Record<number, [number, number][]> = {
  0: [],
  1: [[12, 15], [19, 22]],
  2: [[12, 15], [19, 22]],
  3: [[12, 15]],
  4: [[12, 15], [19, 22]],
  5: [[12, 15], [19, 22]],
  6: [[12, 15], [19, 22]],
};
const DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
const fmtH = (h: number) => `${Math.floor(h)}h${h % 1 ? "30" : "00"}`;

function openStatus(now: Date) {
  const slots = HOURS[now.getDay()];
  const t = now.getHours() + now.getMinutes() / 60;
  for (const [a, b] of slots) if (t >= a && t < b) return { open: true, text: `Ouvert · service jusqu'à ${fmtH(b)}` };
  for (const [a] of slots) if (t < a) return { open: false, text: `Fermé · réouverture à ${fmtH(a)} aujourd'hui` };
  // prochain jour ouvert
  for (let i = 1; i <= 7; i++) {
    const d = (now.getDay() + i) % 7;
    if (HOURS[d].length) return { open: false, text: `Fermé · réouverture ${i === 1 ? "demain" : DAYS[d].toLowerCase()} à ${fmtH(HOURS[d][0][0])}` };
  }
  return { open: false, text: "Fermé" };
}

/* ---------- Menu ---------- */
type Dish = { id: string; name: string; desc: string; price: number; cat: string; tags: string[]; img?: string };
const CATS = ["Entrées", "Plats de la Mer", "Viandes", "Risottos & Pâtes", "Desserts", "Vins au verre"];
const MENU: Dish[] = [
  { id: "huitres", name: "Huîtres de Dakhla", desc: "Ouvertes à la commande, citron, vinaigre à l'échalote, pain de seigle beurré. Par 6 ou par 12.", price: 110, cat: "Entrées", tags: ["Signature", "Mer"] },
  { id: "escargots", name: "Escargots en persillade", desc: "Beurre d'ail et persil, chapelure dorée, servis brûlants comme au bistrot.", price: 95, cat: "Entrées", tags: ["Signature"] },
  { id: "landaise", name: "Salade landaise", desc: "Magret fumé, gésiers confits, foie gras mi-cuit, pignons, vinaigrette à la framboise.", price: 130, cat: "Entrées", tags: ["Signature"] },
  { id: "tartare-entree", name: "Tartare de bœuf en entrée", desc: "Coupé au couteau, jaune d'œuf, câpres, cornichons, frites maison.", price: 120, cat: "Entrées", tags: [] },
  { id: "veloute", name: "Velouté du marché", desc: "Selon l'arrivage du matin : potimarron, champignons ou petits pois, crème légère, croûtons.", price: 70, cat: "Entrées", tags: ["Végétarien"] },
  { id: "chevrefrais", name: "Chèvre frais & légumes grillés", desc: "Fromage de chèvre, aubergine et courgette grillées, miel, thym, mesclun.", price: 85, cat: "Entrées", tags: ["Végétarien"] },
  { id: "saintpierre", name: "Saint-Pierre & noix de Saint-Jacques", desc: "Le plat cité par nos clients : poisson nacré, Saint-Jacques snackées, beurre blanc, légumes du marché.", price: 270, cat: "Plats de la Mer", tags: ["Signature", "Mer"], img: saintPierreImg },
  { id: "sole", name: "Sole meunière", desc: "Beurre noisette, citron, persil, pommes vapeur. Selon arrivage du port d'Agadir.", price: 240, cat: "Plats de la Mer", tags: ["Mer"] },
  { id: "bar", name: "Bar grillé, vierge aux herbes", desc: "Filet de bar, tomates confites, olives, huile d'olive, riz pilaf ou légumes.", price: 210, cat: "Plats de la Mer", tags: ["Mer"] },
  { id: "gambas", name: "Gambas flambées", desc: "Ail, persil, piment doux, flambées au cognac, riz parfumé.", price: 230, cat: "Plats de la Mer", tags: ["Mer"] },
  { id: "canard", name: "Cuisse de canard confite", desc: "Peau croustillante, pommes sarladaises, salade verte. Le grand classique de Sandrine.", price: 190, cat: "Viandes", tags: ["Signature"], img: canardImg },
  { id: "magret", name: "Magret de canard aux fruits", desc: "Sauce aux fruits rouges ou à l'orange selon la saison, gratin dauphinois.", price: 220, cat: "Viandes", tags: [] },
  { id: "tartare-plat", name: "Tartare de bœuf, frites maison", desc: "Préparé minute à votre goût, frites et salade. Doux, relevé ou très relevé.", price: 180, cat: "Viandes", tags: [] },
  { id: "entrecote", name: "Entrecôte, sauce au poivre", desc: "Viande maturée, sauce crème au poivre concassé, frites maison.", price: 260, cat: "Viandes", tags: [] },
  { id: "agneau", name: "Souris d'agneau confite", desc: "Cuite lentement, jus au thym, semoule fine ou légumes rôtis.", price: 210, cat: "Viandes", tags: [] },
  { id: "risotto-truffe", name: "Risotto aux champignons & truffe", desc: "Riz carnaroli crémeux, champignons du marché, parmesan, pointe de truffe.", price: 195, cat: "Risottos & Pâtes", tags: ["Signature", "Végétarien"], img: risottoImg },
  { id: "risotto-mer", name: "Risotto aux fruits de mer", desc: "Gambas, moules, calamars, bisque légère, persil plat.", price: 220, cat: "Risottos & Pâtes", tags: ["Mer"] },
  { id: "pates", name: "Pâtes fraîches du moment", desc: "Faites maison, sauce selon l'ardoise : tomate-basilic, crème-champignons ou pesto.", price: 145, cat: "Risottos & Pâtes", tags: ["Végétarien"] },
  { id: "parfait", name: "Parfait glacé maison", desc: "Le dessert dont on parle : parfait onctueux, coulis de fruits, tuile croustillante.", price: 75, cat: "Desserts", tags: ["Signature"] },
  { id: "mangue", name: "Mangue & douceur exotique", desc: "Mangue fraîche, crème légère, sorbet ou espuma selon l'inspiration du jour.", price: 80, cat: "Desserts", tags: ["Signature"] },
  { id: "tarte", name: "Tarte du jour", desc: "Citron meringuée, fruits de saison ou chocolat : demandez l'ardoise.", price: 65, cat: "Desserts", tags: [] },
  { id: "fondant", name: "Fondant au chocolat", desc: "Cœur coulant, glace vanille maison, éclats de noisettes.", price: 85, cat: "Desserts", tags: [] },
  { id: "vin-blanc", name: "Vin blanc au verre", desc: "Sélection de Fabrice selon les plats du jour — sec et vif pour la mer.", price: 70, cat: "Vins au verre", tags: ["Bar à vins"] },
  { id: "vin-rouge", name: "Vin rouge au verre", desc: "Rouge de caractère pour le canard et les viandes, servi à température.", price: 75, cat: "Vins au verre", tags: ["Bar à vins"] },
  { id: "vin-rose", name: "Vin rosé au verre", desc: "Frais et fruité, l'allié des déjeuners en terrasse d'Agadir.", price: 65, cat: "Vins au verre", tags: ["Bar à vins"] },
  { id: "vin-prestige", name: "Cuvée prestige au verre", desc: "Une belle bouteille ouverte au verre, selon la cave du moment. Demandez à Fabrice.", price: 90, cat: "Vins au verre", tags: ["Bar à vins", "Signature"] },
];

/* Ardoise du jour : rotation selon le jour de semaine */
const ARDOISE: Record<number, { entree: string; plat: string; dessert: string; vin: string; note: string }> = {
  0: { entree: "—", plat: "Dimanche, la maison se repose", dessert: "—", vin: "—", note: "Fermé le dimanche. À lundi, dès le marché du matin !" },
  1: { entree: "Velouté de potimarron, éclats de châtaigne", plat: "Cuisse de canard confite, pommes sarladaises", dessert: "Tarte citron meringuée", vin: "Rouge souple au verre", note: "Reprise en douceur après le marché du lundi." },
  2: { entree: "Escargots en persillade", plat: "Bar grillé, vierge aux herbes", dessert: "Parfait glacé maison", vin: "Blanc sec au verre", note: "Le poisson du port est arrivé ce matin." },
  3: { entree: "Salade landaise", plat: "Risotto aux champignons & truffe", dessert: "Mangue & douceur exotique", vin: "Rosé frais au verre", note: "Mercredi, service du midi uniquement." },
  4: { entree: "Huîtres de Dakhla", plat: "Saint-Pierre & noix de Saint-Jacques", dessert: "Fondant au chocolat", vin: "Blanc minéral au verre", note: "Le grand plat de la maison est à l'ardoise." },
  5: { entree: "Tartare de bœuf en entrée", plat: "Magret de canard aux fruits rouges", dessert: "Parfait glacé maison", vin: "Cuvée prestige au verre", note: "Vendredi soir, pensez à réserver." },
  6: { entree: "Chèvre frais & légumes grillés", plat: "Entrecôte sauce au poivre, frites maison", dessert: "Tarte du jour", vin: "Rouge de caractère au verre", note: "Samedi gourmand, midi et soir." },
};

const CAT_ICONS: Record<string, typeof Soup> = {
  "Entrées": Soup, "Plats de la Mer": Fish, "Viandes": Beef,
  "Risottos & Pâtes": UtensilsCrossed, "Desserts": CakeSlice, "Vins au verre": Wine,
};

const FAQS = [
  { q: "Faut-il réserver ?", a: "C'est vivement conseillé, surtout le soir et le week-end : la salle est intimiste et l'ardoise attire du monde. Réservez via le formulaire ci-dessus, par téléphone ou WhatsApp au 06 25 99 64 18." },
  { q: "Pourquoi n'y a-t-il pas de carte fixe ?", a: "Parce que Sandrine cuisine selon les arrivages du marché et du port d'Agadir. L'ardoise change chaque jour : c'est la garantie du frais et du fait maison. Les plats et prix présentés ici sont indicatifs." },
  { q: "Quels sont les horaires ?", a: "Lundi, mardi, jeudi, vendredi et samedi : 12h00–15h00 et 19h00–22h00. Mercredi : 12h00–15h00 uniquement. Dimanche : fermé." },
  { q: "Peut-on commander à emporter ?", a: "Oui. Composez votre panier depuis le menu interactif et envoyez la commande par WhatsApp ; nous vous confirmerons l'heure de retrait. Tout dépend de l'ardoise du jour." },
  { q: "Y a-t-il du vin au verre ?", a: "Oui, L'Ardoise Gourmande est aussi un bar à vins. Fabrice ouvre chaque jour une sélection au verre, accordée aux plats de l'ardoise." },
  { q: "Quel budget prévoir ?", a: "Comptez environ 150 à 450 DH par personne selon vos envies (entrée, plat, dessert, vin au verre). Les prix du menu en ligne sont indicatifs, selon arrivage." },
  { q: "Où êtes-vous situés ?", a: "Immeuble Hasna, Boulevard Hassan II à Agadir, juste à côté du magasin Nicolas. L'itinéraire est disponible dans la section Localisation." },
];

type CartItem = { dish: Dish; qty: number };
type Review = { id: string; value: { name: string; rating: number; text: string; dish?: string } };

export default function App() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);
  const status = openStatus(now);
  const today = ARDOISE[now.getDay()];
  const dateFr = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  const [cat, setCat] = useState("Tout");
  const [query, setQuery] = useState("");
  const [onlySig, setOnlySig] = useState(false);
  const [onlyVeg, setOnlyVeg] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [faq, setFaq] = useState<number | null>(0);
  const [lightbox, setLightbox] = useState<string | null>(null);

  const filtered = useMemo(() => MENU.filter(d =>
    (cat === "Tout" || d.cat === cat) &&
    (!onlySig || d.tags.includes("Signature")) &&
    (!onlyVeg || d.tags.includes("Végétarien")) &&
    (d.name + " " + d.desc).toLowerCase().includes(query.toLowerCase())
  ), [cat, query, onlySig, onlyVeg]);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.qty * i.dish.price, 0);
  const add = (dish: Dish) => setCart(c => {
    const f = c.find(i => i.dish.id === dish.id);
    return f ? c.map(i => i.dish.id === dish.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { dish, qty: 1 }];
  });
  const setQty = (id: string, qty: number) =>
    setCart(c => qty <= 0 ? c.filter(i => i.dish.id !== id) : c.map(i => i.dish.id === id ? { ...i, qty } : i));

  const orderWa = () => {
    const lines = cart.map(i => `• ${i.qty} × ${i.dish.name} — ${i.qty * i.dish.price} DH`).join("\n");
    const msg = `Bonjour L'Ardoise Gourmande ! Je souhaite commander à emporter :\n${lines}\nTotal indicatif : ${cartTotal} DH\nMerci de me confirmer la disponibilité selon l'ardoise du jour et l'heure de retrait.`;
    return `${WA}?text=${encodeURIComponent(msg)}`;
  };

  /* Réservation */
  const [resa, setResa] = useState({ name: "", phone: "", date: "", service: "soir", people: "2", occasion: "Dîner en amoureux", note: "" });
  const [resaState, setResaState] = useState<{ kind: "idle" | "busy" | "ok" | "err"; msg?: string }>({ kind: "idle" });
  const resaDay = resa.date ? new Date(resa.date + "T12:00:00").getDay() : null;
  const resaClosed = resaDay === 0 || (resaDay === 3 && resa.service === "soir");
  const submitResa = async () => {
    if (!resa.name.trim() || !resa.phone.trim() || !resa.date) { setResaState({ kind: "err", msg: "Merci d'indiquer votre nom, votre téléphone et la date souhaitée." }); return; }
    if (resaClosed) { setResaState({ kind: "err", msg: resaDay === 0 ? "Nous sommes fermés le dimanche. Choisissez un autre jour, nous serons ravis de vous accueillir." : "Le mercredi, nous servons uniquement le midi. Choisissez le service du midi ou un autre jour." }); return; }
    setResaState({ kind: "busy" });
    try {
      await api("records.create", { collection: "reservations", value: { ...resa, people: Number(resa.people), created_label: new Date().toISOString() } });
      setResaState({ kind: "ok", msg: `Merci ${resa.name} ! Votre demande pour ${resa.people} personne(s), le ${new Date(resa.date + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} ${resa.service === "midi" ? "au déjeuner" : "au dîner"}, est bien enregistrée. Fabrice vous confirmera par téléphone au ${resa.phone}.` });
    } catch (e: unknown) { setResaState({ kind: "err", msg: e instanceof Error ? e.message : "Erreur inconnue" }); }
  };

  /* Avis */
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rev, setRev] = useState({ name: "", rating: 5, text: "", dish: "" });
  const [revState, setRevState] = useState<{ kind: "idle" | "busy" | "ok" | "err"; msg?: string }>({ kind: "idle" });
  const loadReviews = async () => {
    try {
      const data = await api("records.list", { collection: "reviews" }) as { records?: Review[] };
      setReviews(data.records || []);
    } catch { /* avis indisponibles en aperçu */ }
  };
  useEffect(() => { loadReviews(); }, []);
  const submitReview = async () => {
    if (!rev.name.trim() || !rev.text.trim()) { setRevState({ kind: "err", msg: "Indiquez votre prénom et quelques mots sur votre repas." }); return; }
    setRevState({ kind: "busy" });
    try {
      await api("records.create", { collection: "reviews", value: { ...rev } });
      setRev({ name: "", rating: 5, text: "", dish: "" });
      setRevState({ kind: "ok", msg: "Merci ! Votre avis est publié ci-dessous." });
      await loadReviews();
    } catch (e: unknown) { setRevState({ kind: "err", msg: e instanceof Error ? e.message : "Erreur inconnue" }); }
  };

  /* Contact */
  const [contact, setContact] = useState({ name: "", contact: "", subject: "Question générale", message: "" });
  const [contactState, setContactState] = useState<{ kind: "idle" | "busy" | "ok" | "err"; msg?: string }>({ kind: "idle" });
  const submitContact = async () => {
    if (!contact.name.trim() || !contact.message.trim()) { setContactState({ kind: "err", msg: "Indiquez votre nom et votre message." }); return; }
    setContactState({ kind: "busy" });
    try {
      await api("records.create", { collection: "messages", value: { ...contact } });
      setContact({ name: "", contact: "", subject: "Question générale", message: "" });
      setContactState({ kind: "ok", msg: "Message bien reçu, merci ! Nous vous répondrons très vite. Pour une réservation du jour même, appelez le 06 25 99 64 18." });
    } catch (e: unknown) { setContactState({ kind: "err", msg: e instanceof Error ? e.message : "Erreur inconnue" }); }
  };

  const inputCls = "w-full rounded-lg border border-[var(--line)] bg-white px-3.5 py-2.5 text-[15px] text-[var(--encre)] placeholder:text-[#a39a83]";
  const labelCls = "block text-[13px] font-semibold tracking-wide text-[var(--olive2)] mb-1.5 uppercase";
  const nav = [["Ardoise du jour", "#ardoise"], ["Menu", "#menu"], ["Réserver", "#reserver"], ["Avis", "#avis"], ["Galerie", "#galerie"], ["Nous trouver", "#localisation"], ["Contact", "#contact"]];

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--creme)]" style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>

      {/* ===== Navigation ===== */}
      <header data-safe-area-sticky-top className="sticky z-40 border-b border-[#c39a3b]/30 bg-[#171a17]/95 shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md" style={{ top: "var(--safe-area-inset-top)" }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2.5 px-4 py-3">
          <a href="#top" className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--dore)] bg-[#c39a3b]/15 text-[var(--dore2)] transition group-hover:bg-[var(--dore)] group-hover:text-[var(--ardoise)]"><UtensilsCrossed size={17} /></span>
            <span className="leading-tight">
              <span className="font-display block text-[19px] font-bold text-[var(--creme)]">L'Ardoise Gourmande</span>
              <span className="block text-[11px] tracking-[0.18em] text-[var(--dore2)] uppercase">Chez Sandrine &amp; Fabrice · Agadir</span>
            </span>
          </a>
          <nav className="order-3 flex w-full flex-wrap justify-center gap-1 pt-1 lg:order-2 lg:w-auto lg:flex-1 lg:pt-0">
            <div className="flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-1">
              {nav.map(([l, h]) => (
                <a key={h} href={h} className="rounded-full px-3 py-1 text-[13.5px] font-medium text-[#e8dfc9] transition-all hover:bg-white/10 hover:text-[var(--dore2)]">
                  {l}
                </a>
              ))}
            </div>
          </nav>
          <div className="order-2 ml-auto flex items-center gap-2 lg:order-3 lg:ml-0">
            <button onClick={() => setCartOpen(true)} className="relative flex items-center gap-2 rounded-full border border-[var(--dore)] px-3.5 py-2 text-[14px] font-semibold text-[var(--dore2)] transition hover:bg-[var(--dore)] hover:text-[var(--ardoise)]" aria-label="Ouvrir le panier">
              <ShoppingBag size={16} /> Panier
              {cartCount > 0 && <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--olive)] px-1 text-[11px] font-bold text-white">{cartCount}</span>}
            </button>
            <a href="#reserver" className="rounded-full bg-[var(--dore)] px-4 py-2 text-[14px] font-bold text-[var(--ardoise)] shadow-sm transition hover:bg-[var(--dore2)]">Réserver</a>
          </div>
        </div>
      </header>

      {/* ===== Hero ===== */}
      <section id="top" className="relative bg-[var(--ardoise)]">
        <img src={heroImg} alt="Intérieur bistrot de L'Ardoise Gourmande à Agadir" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--ardoise)] via-[var(--ardoise)]/40 to-transparent" />
        <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-14 sm:pt-24 sm:pb-20">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold ${status.open ? "bg-[var(--olive)] text-white" : "bg-[#5a4632] text-[#f0dfC0]"}`}>
              <span className={`h-2 w-2 rounded-full ${status.open ? "bg-emerald-300" : "bg-amber-300"}`} /> {status.text}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-[13px] font-semibold text-[var(--creme)]">
              <Star size={14} className="fill-[var(--dore2)] text-[var(--dore2)]" /> 4,8/5 · environ 575 avis Google
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-[13px] font-semibold text-[var(--creme)]"><Wine size={14} /> Restaurant &amp; bar à vins</span>
          </div>
          <h1 className="font-display mt-6 max-w-3xl text-[clamp(2.6rem,7vw,4.6rem)] leading-[1.02] font-bold text-[var(--creme)]">
            La cuisine du marché,<br /><span className="text-[var(--dore2)] italic">écrite à la craie</span> chaque matin.
          </h1>
          <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-[#ece2cb]">
            Chez Sandrine et Fabrice, pas de carte figée : Sandrine cuisine le terroir français et les saveurs du monde
            selon les arrivages, tout est fait maison avec les produits frais du marché. Fabrice vous accueille en salle
            et ouvre de belles bouteilles au verre.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#reserver" className="rounded-full bg-[var(--dore)] px-6 py-3.5 text-[16px] font-bold text-[var(--ardoise)] shadow-lg hover:bg-[var(--dore2)]">Réserver une table</a>
            <a href="#ardoise" className="rounded-full border border-[var(--creme)]/70 px-6 py-3.5 text-[16px] font-semibold text-[var(--creme)] hover:bg-white/10">L'ardoise du jour</a>
            <a href={WA} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[#25a35a] px-6 py-3.5 text-[16px] font-bold text-white hover:bg-[#1e8c4c]"><MessageCircle size={18} /> WhatsApp</a>
          </div>
          <div className="mt-10 grid max-w-3xl grid-cols-1 gap-3 text-[14.5px] text-[#e8dfc9] sm:grid-cols-3">
            <p className="flex gap-2"><MapPin size={17} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> Boulevard Hassan II, à côté du magasin Nicolas, Agadir</p>
            <p className="flex gap-2"><Clock size={17} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> Midi 12h–15h · Soir 19h–22h <span className="text-[#c9bd9d]">(mer. midi seul, dim. fermé)</span></p>
            <p className="flex gap-2"><Phone size={17} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> <a href="tel:+212625996418" className="font-semibold hover:text-[var(--dore2)]">{PHONE_DISPLAY}</a></p>
          </div>
        </div>
      </section>

      {/* ===== Histoire ===== */}
      <section className="texture">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-tight font-bold">Sandrine en cuisine,<br />Fabrice en salle</h2>
            <div className="gold-rule my-5 w-40" style={{ background: "linear-gradient(90deg,var(--dore),transparent)" }} />
            <p className="text-[16.5px] leading-relaxed text-[#45412f]">
              C'est une histoire de couple et de marché. Chaque matin, Sandrine choisit poissons, viandes, légumes et fruits
              selon les arrivages d'Agadir, puis compose l'ardoise du jour : cuisine française du terroir, clins d'œil du monde,
              tout fait maison, des escargots en persillade au parfait glacé.
            </p>
            <p className="mt-4 text-[16.5px] leading-relaxed text-[#45412f]">
              En salle, Fabrice raconte les plats, conseille l'accord et sert le vin au verre — car L'Ardoise Gourmande est
              aussi un bar à vins. On y vient pour un Saint-Pierre aux Saint-Jacques, on y revient pour l'accueil.
            </p>
            <div className="mt-7 grid grid-cols-3 gap-3 text-center">
              {[["4,8/5", "note Google"], ["≈ 575", "avis clients"], ["150–450 DH", "par personne"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl border border-[var(--line)] bg-[var(--papier)] px-2 py-4">
                  <p className="font-display text-[clamp(1.3rem,3.5vw,1.9rem)] font-bold text-[var(--olive2)]">{v}</p>
                  <p className="text-[12.5px] tracking-wide text-[var(--muted)] uppercase">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="chalk-board rounded-[28px] border-[8px] border-[#4a3826] px-7 py-8 shadow-xl" style={{ boxShadow: "inset 0 0 50px rgba(0,0,0,.5)" }}>
            <p className="text-[12.5px] font-semibold tracking-[0.28em] text-[var(--dore2)] uppercase">À la craie, selon le marché</p>
            <ul className="mt-4 space-y-0">
              {["Huîtres de Dakhla", "Escargots en persillade", "Salade landaise", "Saint-Pierre & Saint-Jacques", "Cuisse de canard confite", "Risotto à la truffe", "Parfait & mangue"].map((s, i) => (
                <li key={s} className="chalk-line flex items-baseline justify-between gap-4 py-3">
                  <span className="chalk text-[clamp(1.3rem,3.6vw,1.7rem)] leading-tight font-semibold" style={{ transform: `rotate(${i % 2 ? 0.4 : -0.4}deg)` }}>{s}</span>
                  <span className="text-[var(--dore2)]">✦</span>
                </li>
              ))}
            </ul>
            <p className="chalk mt-5 text-[19px] opacity-90">… et ce que le marché nous réserve demain.</p>
          </div>
        </div>
      </section>

      {/* ===== Ardoise du jour ===== */}
      <section id="ardoise" className="bg-[var(--ardoise)] px-4 py-16">
        <div className="chalk-board mx-auto max-w-4xl rounded-[28px] border-[10px] border-[#4a3826] px-5 py-10 shadow-2xl sm:px-12" style={{ boxShadow: "inset 0 0 60px rgba(0,0,0,.55), 0 24px 50px rgba(0,0,0,.45)" }}>
          <p className="text-center text-[13px] font-semibold tracking-[0.3em] text-[var(--dore2)] uppercase">— {dateFr} —</p>
          <h2 className="chalk mt-2 text-center text-[clamp(2.4rem,6vw,3.8rem)] leading-none font-bold">L'Ardoise du Jour</h2>
          <p className="chalk mt-3 text-center text-[19px] opacity-90">{today.note}</p>
          <div className="mx-auto mt-8 max-w-xl space-y-0">
            {[["Pour commencer", today.entree], ["Le plat de Sandrine", today.plat], ["La douceur", today.dessert], ["Le verre de Fabrice", today.vin]].map(([label, val]) => (
              <div key={label} className="chalk-line flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                <span className="text-[12.5px] font-semibold tracking-[0.22em] text-[var(--dore2)] uppercase">{label}</span>
                <span className="chalk text-right text-[clamp(1.25rem,3.4vw,1.65rem)] leading-snug font-semibold">{val}</span>
              </div>
            ))}
          </div>
          <p className="mt-7 text-center text-[14px] text-[#cfc4a6]">
            L'ardoise réelle est écrite chaque matin selon le marché — celle-ci vous donne le ton de la maison.
            Pour connaître les plats du moment, appelez le <a href="tel:+212625996418" className="font-bold text-[var(--dore2)]">{PHONE_DISPLAY}</a>.
          </p>
          <div className="mt-6 text-center">
            <a href="#reserver" className="inline-block rounded-full bg-[var(--dore)] px-6 py-3 font-bold text-[var(--ardoise)] hover:bg-[var(--dore2)]">Réserver pour aujourd'hui</a>
          </div>
        </div>
      </section>

      {/* ===== Signatures & galerie ===== */}
      <section id="galerie" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-[clamp(2rem,4.5vw,3rem)] font-bold">Plats signatures, en images</h2>
        <p className="mt-2 max-w-2xl text-[16px] text-[var(--muted)]">Ceux que les clients citent dans leurs avis — quand l'arrivage le permet, ils sont à l'ardoise. Touchez une photo pour l'agrandir.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { img: saintPierreImg, name: "Saint-Pierre & Saint-Jacques", desc: "Poisson nacré, noix snackées, beurre blanc : le plat emblème de la maison.", price: "≈ 270 DH" },
            { img: canardImg, name: "Cuisse de canard confite", desc: "Peau croustillante, pommes sarladaises : le terroir dans l'assiette.", price: "≈ 190 DH" },
            { img: risottoImg, name: "Risotto champignons & truffe", desc: "Crémeux, parmesan, pointe de truffe : le préféré des habitués.", price: "≈ 195 DH" },
          ].map(s => (
            <article key={s.name} className="overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--papier)] shadow-sm">
              <button onClick={() => setLightbox(s.img)} className="block w-full" aria-label={`Agrandir la photo : ${s.name}`}>
                <img src={s.img} alt={s.name} className="h-52 w-full object-cover" />
              </button>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-[22px] leading-tight font-bold">{s.name}</h3>
                  <span className="shrink-0 rounded-full bg-[var(--creme2)] px-2.5 py-1 text-[13px] font-bold text-[var(--olive2)]">{s.price}</span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-[#55503e]">{s.desc}</p>
              </div>
            </article>
          ))}
          <article className="chalk-board flex flex-col justify-center rounded-3xl border-[6px] border-[#4a3826] p-6">
            <p className="text-[12px] font-semibold tracking-[0.24em] text-[var(--dore2)] uppercase">Aussi à l'ardoise</p>
            <ul className="mt-3 space-y-2">
              {["Escargots en persillade", "Huîtres de Dakhla", "Salade landaise", "Tartare au couteau", "Parfait & mangue"].map(s => (
                <li key={s} className="chalk text-[20px] leading-tight font-semibold">{s}</li>
              ))}
            </ul>
            <a href="#menu" className="mt-5 inline-block rounded-full bg-[var(--dore)] px-4 py-2.5 text-center text-[14px] font-bold text-[var(--ardoise)]">Voir tout le menu</a>
          </article>
        </div>
        <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-[#55503e]">
          <Sparkles size={16} className="text-[var(--dore)]" />
          Aussi cités par nos clients : escargots en persillade, huîtres de Dakhla, salade landaise, tartare coupé au couteau, parfait et mangue en dessert.
        </p>
      </section>

      {/* ===== Menu interactif ===== */}
      <section id="menu" className="border-y border-[var(--line)] bg-[var(--papier)]">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-[clamp(2rem,4.5vw,3rem)] font-bold">Le menu, à composer</h2>
              <p className="mt-2 max-w-2xl text-[16px] text-[var(--muted)]">
                Pas de carte figée : ces plats et prix sont <strong className="text-[var(--olive2)]">indicatifs, selon l'arrivage du marché</strong>.
                Ajoutez vos envies au panier pour une commande à emporter via WhatsApp.
              </p>
            </div>
            <button onClick={() => setCartOpen(true)} className="flex items-center gap-2 rounded-full bg-[var(--ardoise)] px-5 py-3 font-bold text-[var(--creme)] hover:bg-[var(--ardoise3)]">
              <ShoppingBag size={17} /> Mon panier{cartCount > 0 ? ` · ${cartCount} article${cartCount > 1 ? "s" : ""} · ${cartTotal} DH` : ""}
            </button>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            <div className="relative max-w-md">
              <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--muted)]" />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher un plat… (canard, truffe, huîtres)" className={`${inputCls} pl-10`} aria-label="Rechercher un plat" />
            </div>
            <div className="flex flex-wrap gap-2">
              {["Tout", ...CATS].map(c => (
                <button key={c} onClick={() => setCat(c)} className={`rounded-full px-4 py-2 text-[14.5px] font-semibold transition ${cat === c ? "bg-[var(--olive2)] text-white" : "border border-[var(--line)] bg-white text-[#55503e] hover:border-[var(--olive)]"}`}>{c}</button>
              ))}
              <button onClick={() => setOnlySig(v => !v)} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[14.5px] font-semibold ${onlySig ? "bg-[var(--dore)] text-[var(--ardoise)]" : "border border-[var(--line)] bg-white text-[#55503e]"}`}><Star size={14} /> Signatures</button>
              <button onClick={() => setOnlyVeg(v => !v)} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[14.5px] font-semibold ${onlyVeg ? "bg-[var(--olive)] text-white" : "border border-[var(--line)] bg-white text-[#55503e]"}`}><Leaf size={14} /> Végétarien</button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="mt-10 rounded-2xl border border-dashed border-[var(--line)] bg-white px-5 py-8 text-center text-[15.5px] text-[var(--muted)]">
              Aucun plat ne correspond — essayez « canard », « risotto » ou réinitialisez les filtres.
              <button onClick={() => { setQuery(""); setCat("Tout"); setOnlySig(false); setOnlyVeg(false); }} className="ml-2 font-bold text-[var(--olive2)] underline">Tout afficher</button>
            </p>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map(d => {
                const Icon = CAT_ICONS[d.cat] || UtensilsCrossed;
                const inCart = cart.find(i => i.dish.id === d.id)?.qty || 0;
                return (
                  <article key={d.id} className="flex flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-sm">
                    <div className="flex flex-1 flex-col p-5">
                      <p className="flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.14em] text-[var(--olive)] uppercase"><Icon size={13} /> {d.cat}</p>
                      <h3 className="font-display mt-1.5 text-[21px] leading-tight font-bold [overflow-wrap:anywhere]">{d.name}</h3>
                      <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-[#5c5744]">{d.desc}</p>
                      {d.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {d.tags.map(t => <span key={t} className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${t === "Signature" ? "bg-[#f3e5c3] text-[#7a5c14]" : "bg-[#e7ead9] text-[var(--olive2)]"}`}>{t}</span>)}
                        </div>
                      )}
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-dashed border-[var(--line)] pt-4">
                        <span className="font-display text-[22px] font-bold text-[var(--olive2)]">{d.price} <span className="text-[14px]">DH</span></span>
                        {inCart === 0 ? (
                          <button onClick={() => add(d)} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ardoise)] px-4 py-2.5 text-[14px] font-bold text-[var(--creme)] hover:bg-[var(--olive2)]"><Plus size={15} /> Ajouter</button>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--creme2)] p-1">
                            <button onClick={() => setQty(d.id, inCart - 1)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white font-bold" aria-label={`Retirer un ${d.name}`}><Minus size={15} /></button>
                            <span className="min-w-6 text-center font-bold">{inCart}</span>
                            <button onClick={() => add(d)} className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ardoise)] font-bold text-white" aria-label={`Ajouter un ${d.name}`}><Plus size={15} /></button>
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          <p className="mt-6 text-[13.5px] text-[var(--muted)]">Prix indicatifs en dirhams, susceptibles de varier selon l'arrivage. L'ardoise du jour fait foi en salle.</p>
        </div>
      </section>

      {/* ===== Réservation (mise en avant) ===== */}
      <section id="reserver" className="bg-[var(--ardoise)] px-4 py-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.15fr]">
          <div className="text-[var(--creme)]">
            <p className="inline-flex items-center gap-2 rounded-full border border-[var(--dore)] px-3 py-1.5 text-[13px] font-semibold text-[var(--dore2)]"><CalendarDays size={14} /> Réservation conseillée</p>
            <h2 className="font-display mt-5 text-[clamp(2.2rem,5vw,3.4rem)] leading-tight font-bold">Réservez votre table<br /><span className="text-[var(--dore2)] italic">chez Sandrine &amp; Fabrice</span></h2>
            <p className="mt-4 max-w-md text-[16.5px] leading-relaxed text-[#e2d7ba]">
              La salle est intimiste et l'ardoise change chaque jour : les belles tables partent vite, surtout le vendredi
              et le samedi soir. Laissez votre demande, Fabrice vous rappelle pour confirmer.
            </p>
            <ul className="mt-6 space-y-3 text-[15.5px] text-[#e2d7ba]">
              <li className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> Déjeuner 12h00–15h00 · Dîner 19h00–22h00</li>
              <li className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> Mercredi : déjeuner uniquement · Dimanche : fermé</li>
              <li className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> Anniversaire, dîner en amoureux, table d'affaires : dites-le nous</li>
            </ul>
            <p className="mt-7 text-[15px] text-[#cfc4a6]">Pressé ou groupe de plus de 8 ? <a href={WA} target="_blank" rel="noopener" className="font-bold text-[var(--dore2)] underline">Écrivez-nous sur WhatsApp</a> ou appelez le <a href="tel:+212625996418" className="font-bold text-[var(--dore2)]">{PHONE_DISPLAY}</a>.</p>
          </div>

          <div className="rounded-[28px] bg-[var(--papier)] p-6 shadow-2xl sm:p-8">
            {resaState.kind === "ok" ? (
              <div className="py-6 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--olive)] text-white"><Check size={30} /></span>
                <h3 className="font-display mt-5 text-[28px] font-bold">Demande envoyée !</h3>
                <p className="mx-auto mt-3 max-w-md text-[16px] leading-relaxed text-[#55503e] [overflow-wrap:anywhere]">{resaState.msg}</p>
                <button onClick={() => { setResaState({ kind: "idle" }); setResa({ name: "", phone: "", date: "", service: "soir", people: "2", occasion: "Dîner en amoureux", note: "" }); }} className="mt-6 rounded-full border border-[var(--olive)] px-5 py-2.5 font-semibold text-[var(--olive2)]">Faire une autre demande</button>
              </div>
            ) : (
              <>
                <h3 className="font-display text-[26px] font-bold">Votre demande de table</h3>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div><label className={labelCls} htmlFor="r-name">Nom</label><input id="r-name" className={inputCls} value={resa.name} onChange={e => setResa({ ...resa, name: e.target.value })} placeholder="Votre nom" /></div>
                  <div><label className={labelCls} htmlFor="r-phone">Téléphone</label><input id="r-phone" className={inputCls} value={resa.phone} onChange={e => setResa({ ...resa, phone: e.target.value })} placeholder="06 …" inputMode="tel" /></div>
                  <div><label className={labelCls} htmlFor="r-date">Date</label><input id="r-date" type="date" className={inputCls} value={resa.date} min={new Date().toISOString().slice(0, 10)} onChange={e => setResa({ ...resa, date: e.target.value })} /></div>
                  <div>
                    <span className={labelCls}>Service</span>
                    <div className="grid grid-cols-2 gap-2">
                      {[["midi", "Midi · 12h–15h"], ["soir", "Soir · 19h–22h"]].map(([v, l]) => (
                        <button key={v} onClick={() => setResa({ ...resa, service: v })} className={`rounded-lg border px-2 py-2.5 text-[14px] font-semibold ${resa.service === v ? "border-[var(--olive2)] bg-[var(--olive2)] text-white" : "border-[var(--line)] bg-white text-[#55503e]"}`}>{l}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="r-people">Personnes</label>
                    <select id="r-people" className={inputCls} value={resa.people} onChange={e => setResa({ ...resa, people: e.target.value })}>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n} personne{n > 1 ? "s" : ""}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="r-occ">Occasion</label>
                    <select id="r-occ" className={inputCls} value={resa.occasion} onChange={e => setResa({ ...resa, occasion: e.target.value })}>
                      {["Dîner en amoureux", "Anniversaire", "Repas en famille", "Entre amis", "Affaires", "Juste le plaisir"].map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2"><label className={labelCls} htmlFor="r-note">Un mot pour nous (optionnel)</label><textarea id="r-note" className={inputCls} rows={2} value={resa.note} onChange={e => setResa({ ...resa, note: e.target.value })} placeholder="Table en terrasse, allergie, poussette…" /></div>
                </div>
                {resa.date && resaClosed && (
                  <p className="mt-4 rounded-xl bg-[#f7e8d8] px-4 py-3 text-[14.5px] font-medium text-[#7a4a14]">
                    {resaDay === 0 ? "Le dimanche, la maison est fermée — choisissez un autre jour." : "Le mercredi soir, nous sommes fermés — le déjeuner reste ouvert."}
                  </p>
                )}
                {resaState.kind === "err" && <p className="mt-4 rounded-xl bg-[#f9e2dd] px-4 py-3 text-[14.5px] font-medium text-[#8c2f1d]">{resaState.msg}</p>}
                <button onClick={submitResa} disabled={resaState.kind === "busy"} className="mt-6 w-full rounded-full bg-[var(--dore)] py-4 text-[17px] font-bold text-[var(--ardoise)] shadow hover:bg-[#d4ab4e] disabled:opacity-60">
                  {resaState.kind === "busy" ? "Envoi en cours…" : "Envoyer ma demande de réservation"}
                </button>
                <p className="mt-3 text-center text-[13px] text-[var(--muted)]">Sans engagement : nous confirmons par téléphone.</p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ===== Avis ===== */}
      <section id="avis" className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <h2 className="font-display text-[clamp(2rem,4.5vw,3rem)] font-bold">Ce qu'on dit de nous</h2>
          <p className="flex items-center gap-2 pb-2 text-[16px] font-semibold text-[var(--olive2)]">
            <span className="flex">{[1, 2, 3, 4, 5].map(i => <Star key={i} size={18} className="fill-[var(--dore)] text-[var(--dore)]" />)}</span>
            4,8/5 · environ 575 avis Google
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["La cuisine", "Des plats du terroir faits maison, qui changent avec le marché — on ne mange jamais deux fois la même ardoise."],
            ["Le poisson", "Le Saint-Pierre aux Saint-Jacques et les huîtres de Dakhla reviennent sans cesse dans les commentaires."],
            ["L'accueil", "Sandrine en cuisine, Fabrice en salle : une adresse de couple, chaleureuse et de bon conseil sur les vins."],
            ["Les desserts", "Parfait glacé et mangue terminent le repas en douceur, selon les habitués."],
          ].map(([t, d]) => (
            <article key={t} className="rounded-3xl border border-[var(--line)] bg-[var(--papier)] p-5">
              <ChefHat size={20} className="text-[var(--dore)]" />
              <h3 className="font-display mt-2 text-[21px] font-bold">{t}</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#55503e]">{d}</p>
            </article>
          ))}
        </div>

        {reviews.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.slice().reverse().map(r => (
              <article key={r.id} className="rounded-3xl border border-[var(--line)] bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold [overflow-wrap:anywhere]">{r.value.name}</p>
                  <span className="flex shrink-0">{[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} className={i <= r.value.rating ? "fill-[var(--dore)] text-[var(--dore)]" : "text-[#d8cfb6]"} />)}</span>
                </div>
                {r.value.dish && <p className="mt-1 text-[13px] font-semibold text-[var(--olive)] [overflow-wrap:anywhere]">Plat préféré : {r.value.dish}</p>}
                <p className="mt-2 text-[15px] leading-relaxed text-[#45412f] [overflow-wrap:anywhere]">{r.value.text}</p>
              </article>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-8 rounded-[28px] border border-[var(--line)] bg-[var(--papier)] p-6 sm:p-8 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h3 className="font-display text-[26px] font-bold">Vous avez dîné chez nous ?</h3>
            <p className="mt-2 text-[15.5px] leading-relaxed text-[#55503e]">Laissez un mot à Sandrine et Fabrice : il apparaîtra ici, et il nous aide à composer l'ardoise de demain.</p>
            <div className="mt-4 flex items-center gap-1" role="radiogroup" aria-label="Votre note">
              {[1, 2, 3, 4, 5].map(i => (
                <button key={i} onClick={() => setRev({ ...rev, rating: i })} aria-label={`${i} étoile${i > 1 ? "s" : ""}`} className="p-0.5">
                  <Star size={28} className={i <= rev.rating ? "fill-[var(--dore)] text-[var(--dore)]" : "text-[#d8cfb6]"} />
                </button>
              ))}
              <span className="ml-2 font-bold text-[var(--olive2)]">{rev.rating}/5</span>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls} htmlFor="a-name">Prénom</label><input id="a-name" className={inputCls} value={rev.name} onChange={e => setRev({ ...rev, name: e.target.value })} placeholder="Votre prénom" /></div>
            <div><label className={labelCls} htmlFor="a-dish">Plat préféré (optionnel)</label><input id="a-dish" className={inputCls} value={rev.dish} onChange={e => setRev({ ...rev, dish: e.target.value })} placeholder="Le canard confit…" /></div>
            <div className="sm:col-span-2"><label className={labelCls} htmlFor="a-text">Votre avis</label><textarea id="a-text" className={inputCls} rows={3} value={rev.text} onChange={e => setRev({ ...rev, text: e.target.value })} placeholder="Racontez votre repas…" /></div>
            {revState.msg && <p className={`rounded-xl px-4 py-3 text-[14.5px] font-medium sm:col-span-2 ${revState.kind === "ok" ? "bg-[#e7ead9] text-[var(--olive2)]" : "bg-[#f9e2dd] text-[#8c2f1d]"}`}>{revState.msg}</p>}
            <button onClick={submitReview} disabled={revState.kind === "busy"} className="rounded-full bg-[var(--olive2)] py-3 font-bold text-white hover:bg-[var(--olive)] disabled:opacity-60 sm:col-span-2">
              {revState.kind === "busy" ? "Publication…" : "Publier mon avis"}
            </button>
          </div>
        </div>
      </section>

      {/* ===== Localisation + horaires ===== */}
      <section id="localisation" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="font-display text-[clamp(2rem,4.5vw,3rem)] font-bold">Nous trouver</h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="h-[420px] w-full overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--papier)]">
              <iframe
                title="Carte de L'Ardoise Gourmande à Agadir"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${PLACE.lng - 0.008}%2C${PLACE.lat - 0.006}%2C${PLACE.lng + 0.008}%2C${PLACE.lat + 0.006}&layer=mapnik&marker=${PLACE.lat}%2C${PLACE.lng}`}
                className="h-full w-full border-0"
                loading="lazy"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-3xl border border-[var(--line)] bg-[var(--papier)] p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--ardoise)] font-bold text-[var(--dore2)]">1</span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[21px] font-bold">L'Ardoise Gourmande</p>
                <p className="text-[14.5px] text-[#55503e]">{ADDRESS}</p>
              </div>
              <a href={MAPS_DIRECTIONS_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[var(--olive2)] px-5 py-3 font-bold text-white hover:bg-[var(--olive)]">
                <Navigation size={16} /> Itinéraire
              </a>
            </div>
          </div>
          <div className="rounded-3xl bg-[var(--ardoise)] p-6 text-[var(--creme)] sm:p-7">
            <h3 className="font-display flex items-center gap-2 text-[25px] font-bold"><Clock size={20} className="text-[var(--dore2)]" /> Horaires</h3>
            <p className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13.5px] font-semibold ${status.open ? "bg-[var(--olive)] text-white" : "bg-[#5a4632] text-[#f0dfc0]"}`}>
              <span className={`h-2 w-2 rounded-full ${status.open ? "bg-emerald-300" : "bg-amber-300"}`} /> {status.text}
            </p>
            <ul className="mt-5 space-y-0">
              {[1, 2, 3, 4, 5, 6, 0].map(d => (
                <li key={d} className={`flex flex-wrap justify-between gap-x-4 py-2.5 text-[15px] ${d === now.getDay() ? "font-bold text-[var(--dore2)]" : "text-[#e2d7ba]"} border-b border-white/10 last:border-0`}>
                  <span>{DAYS[d]}{d === now.getDay() ? " · aujourd'hui" : ""}</span>
                  <span>{HOURS[d].length ? HOURS[d].map(([a, b]) => `${fmtH(a)}–${fmtH(b)}`).join("  ·  ") : "Fermé"}</span>
                </li>
              ))}
            </ul>
            <div className="gold-rule my-5" />
            <p className="flex gap-2 text-[15px]"><MapPin size={17} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> {ADDRESS}</p>
            <p className="mt-3 flex gap-2 text-[15px]"><Phone size={17} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> <a href="tel:+212625996418" className="font-semibold hover:text-[var(--dore2)]">{PHONE_DISPLAY}</a> <span className="text-[#cfc4a6]">(téléphone &amp; WhatsApp)</span></p>
          </div>
        </div>
      </section>

      {/* ===== FAQ + Contact ===== */}
      <section id="contact" className="border-t border-[var(--line)] bg-[var(--papier)]">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] font-bold">Questions fréquentes</h2>
            <div className="mt-6 space-y-3">
              {FAQS.map((f, i) => (
                <div key={f.q} className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
                  <button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-semibold" aria-expanded={faq === i}>
                    {f.q}
                    <ChevronDown size={18} className={`shrink-0 text-[var(--olive)] transition ${faq === i ? "rotate-180" : ""}`} />
                  </button>
                  {faq === i && <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#55503e]">{f.a}</p>}
                </div>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] font-bold">Écrivez-nous</h2>
            <p className="mt-2 text-[15.5px] text-[#55503e]">Un événement, une grande tablée, une question sur l'ardoise ? Laissez un message, ou passez par <a href={WA} target="_blank" rel="noopener" className="font-bold text-[var(--olive2)] underline">WhatsApp</a>.</p>
            <div className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className={labelCls} htmlFor="c-name">Nom</label><input id="c-name" className={inputCls} value={contact.name} onChange={e => setContact({ ...contact, name: e.target.value })} placeholder="Votre nom" /></div>
                <div><label className={labelCls} htmlFor="c-contact">Téléphone ou e-mail</label><input id="c-contact" className={inputCls} value={contact.contact} onChange={e => setContact({ ...contact, contact: e.target.value })} placeholder="Pour vous répondre" /></div>
              </div>
              <div>
                <label className={labelCls} htmlFor="c-subject">Sujet</label>
                <select id="c-subject" className={inputCls} value={contact.subject} onChange={e => setContact({ ...contact, subject: e.target.value })}>
                  {["Question générale", "Événement / privatisation", "Grande tablée", "Commande à emporter", "Autre"].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div><label className={labelCls} htmlFor="c-msg">Message</label><textarea id="c-msg" className={inputCls} rows={4} value={contact.message} onChange={e => setContact({ ...contact, message: e.target.value })} placeholder="Bonjour Sandrine et Fabrice…" /></div>
              {contactState.msg && <p className={`rounded-xl px-4 py-3 text-[14.5px] font-medium ${contactState.kind === "ok" ? "bg-[#e7ead9] text-[var(--olive2)]" : "bg-[#f9e2dd] text-[#8c2f1d]"}`}>{contactState.msg}</p>}
              <button onClick={submitContact} disabled={contactState.kind === "busy"} className="rounded-full bg-[var(--ardoise)] py-3.5 font-bold text-[var(--creme)] hover:bg-[var(--olive2)] disabled:opacity-60">
                {contactState.kind === "busy" ? "Envoi…" : "Envoyer le message"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="bg-[var(--ardoise)] text-[#e2d7ba]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-3">
          <div>
            <p className="font-display text-[26px] font-bold text-[var(--creme)]">L'Ardoise Gourmande</p>
            <p className="mt-1 text-[13px] tracking-[0.18em] text-[var(--dore2)] uppercase">Chez Sandrine &amp; Fabrice</p>
            <p className="mt-4 text-[15px] leading-relaxed">Cuisine française du terroir et du monde, tout fait maison selon le marché. Restaurant &amp; bar à vins à Agadir.</p>
            <p className="mt-3 flex items-center gap-1.5 text-[15px] font-semibold"><Star size={15} className="fill-[var(--dore2)] text-[var(--dore2)]" /> 4,8/5 · environ 575 avis Google</p>
          </div>
          <div>
            <p className="font-display text-[20px] font-bold text-[var(--creme)]">La maison</p>
            <ul className="mt-3 space-y-2 text-[15px]">
              {nav.map(([l, h]) => <li key={h}><a href={h} className="hover:text-[var(--dore2)]">{l}</a></li>)}
            </ul>
          </div>
          <div>
            <p className="font-display text-[20px] font-bold text-[var(--creme)]">Nous joindre</p>
            <p className="mt-3 flex gap-2 text-[15px]"><MapPin size={16} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> {ADDRESS}</p>
            <p className="mt-3 flex gap-2 text-[15px]"><Phone size={16} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> <a href="tel:+212625996418" className="hover:text-[var(--dore2)]">{PHONE_DISPLAY}</a></p>
            <p className="mt-3 flex gap-2 text-[15px]"><Clock size={16} className="mt-0.5 shrink-0 text-[var(--dore2)]" /> Lun, mar, jeu, ven, sam : 12h–15h &amp; 19h–22h · Mer : 12h–15h · Dim : fermé</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-[13.5px] text-[#b7ab8c]">
          L'Ardoise Gourmande — Agadir · Plats et prix indicatifs selon l'arrivage du marché · L'abus d'alcool est dangereux pour la santé.
        </div>
      </footer>

      {/* ===== WhatsApp flottant ===== */}
      <a href={WA} target="_blank" rel="noopener" aria-label="Nous écrire sur WhatsApp"
        className="fixed right-4 bottom-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25a35a] text-white shadow-xl hover:bg-[#1e8c4c]">
        <MessageCircle size={26} />
      </a>

      {/* ===== Panier ===== */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 pt-[max(1rem,var(--safe-area-inset-top))]" role="dialog" aria-label="Panier commande à emporter">
          <div className="flex min-h-full items-end justify-center sm:items-center">
            <div className="w-full max-w-lg rounded-t-[28px] bg-[var(--papier)] p-6 shadow-2xl sm:rounded-[28px]">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[26px] font-bold">Commande à emporter</h2>
                <button onClick={() => setCartOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--creme2)]" aria-label="Fermer le panier"><X size={18} /></button>
              </div>
              {cart.length === 0 ? (
                <div className="py-8 text-center">
                  <ShoppingBag size={36} className="mx-auto text-[var(--muted)]" />
                  <p className="mt-3 text-[16px] text-[#55503e]">Votre panier est vide. Parcourez le menu et ajoutez vos envies.</p>
                  <a href="#menu" onClick={() => setCartOpen(false)} className="mt-5 inline-block rounded-full bg-[var(--ardoise)] px-6 py-3 font-bold text-[var(--creme)]">Voir le menu</a>
                </div>
              ) : (
                <>
                  <ul className="mt-5 space-y-3">
                    {cart.map(i => (
                      <li key={i.dish.id} className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white p-3.5">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold [overflow-wrap:anywhere]">{i.dish.name}</p>
                          <p className="text-[13.5px] text-[var(--muted)]">{i.dish.price} DH l'unité</p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--creme2)] p-1">
                          <button onClick={() => setQty(i.dish.id, i.qty - 1)} className="flex h-7 w-7 items-center justify-center rounded-full bg-white" aria-label="Diminuer"><Minus size={14} /></button>
                          <span className="min-w-5 text-center text-[14px] font-bold">{i.qty}</span>
                          <button onClick={() => add(i.dish)} className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--ardoise)] text-white" aria-label="Augmenter"><Plus size={14} /></button>
                        </span>
                        <span className="w-16 text-right font-bold">{i.qty * i.dish.price} DH</span>
                        <button onClick={() => setQty(i.dish.id, 0)} className="text-[#b0563f]" aria-label={`Retirer ${i.dish.name}`}><Trash2 size={17} /></button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex items-center justify-between border-t border-dashed border-[var(--line)] pt-4 text-[17px]">
                    <span className="font-semibold">Total indicatif</span>
                    <span className="font-display text-[26px] font-bold text-[var(--olive2)]">{cartTotal} DH</span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[var(--muted)]">Selon l'ardoise du jour : nous confirmerons disponibilité et heure de retrait sur WhatsApp.</p>
                  <a href={orderWa()} target="_blank" rel="noopener" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#25a35a] py-4 text-[16.5px] font-bold text-white hover:bg-[#1e8c4c]">
                    <MessageCircle size={19} /> Envoyer la commande sur WhatsApp
                  </a>
                  <button onClick={() => setCart([])} className="mt-3 w-full py-2 text-[14px] font-semibold text-[#b0563f]">Vider le panier</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===== Visionneuse photo ===== */}
      {lightbox && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 pt-[max(1rem,var(--safe-area-inset-top))] pb-6" role="dialog" aria-label="Photo agrandie">
          <div className="flex min-h-full items-center justify-center px-4">
            <div className="relative">
              <img src={lightbox} alt="Photo de L'Ardoise Gourmande" className="max-h-[calc(100dvh-var(--safe-area-inset-top)-6rem)] w-auto max-w-full rounded-3xl object-contain" />
              <button onClick={() => setLightbox(null)} className="absolute -top-3 -right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg" aria-label="Fermer la photo"><X size={19} /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
