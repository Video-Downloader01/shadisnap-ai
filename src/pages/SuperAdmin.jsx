import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Plus,
  Building2,
  Calendar,
  Image as ImageIcon,
  Users,
  Sparkles,
  Copy,
  Check,
  MessageCircle,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  Trash2,
  Edit3,
  KeyRound,
  Lock,
  Settings,
  X,
  Search,
} from "lucide-react";
import {
  getAdminConfig,
  saveAdminConfig,
  getStudios,
  createStudio,
  updateStudio,
  deleteStudio,
  getWeddings,
  getAllPhotosCount,
  getLeads,
} from "../lib/db";
import { isCloudEnabled } from "../lib/cloudConfig";

const PLANS = ["Free Trial", "Pro Monthly (₹2,999)", "Annual VIP (₹24,999)"];

export default function SuperAdmin() {
  const navigate = useNavigate();
  const [adminCfg, setAdminCfg] = useState(null);
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem("shadisnap_super_admin") === "1"
  );
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const [studios, setStudios] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [totalPhotos, setTotalPhotos] = useState(0);
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  const [showStudioModal, setShowStudioModal] = useState(false);
  const [editingStudioId, setEditingStudioId] = useState(null);
  const [studioForm, setStudioForm] = useState({
    name: "",
    ownerName: "",
    city: "Hisar, Haryana",
    whatsapp: "",
    instagram: "",
    passcode: "",
    plan: "Free Trial",
  });

  const [showAdminSettings, setShowAdminSettings] = useState(false);
  const [adminForm, setAdminForm] = useState({});

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }

  async function refresh() {
    const [cfg, sList, wList, pCount, lList] = await Promise.all([
      getAdminConfig(),
      getStudios(),
      getWeddings(),
      getAllPhotosCount(),
      getLeads(),
    ]);
    setAdminCfg(cfg);
    setAdminForm(cfg);
    setStudios(sList);
    setWeddings(wList);
    setTotalPhotos(pCount);
    setLeads(lList);
  }

  useEffect(() => {
    refresh();
  }, []);

  function handleUnlock(e) {
    e.preventDefault();
    if (pinInput.trim() === (adminCfg?.adminPin || "9999")) {
      sessionStorage.setItem("shadisnap_super_admin", "1");
      setUnlocked(true);
      setPinError("");
    } else {
      setPinError("Galat Super Admin PIN! Default PIN: 9999");
    }
  }

  function handleLock() {
    sessionStorage.removeItem("shadisnap_super_admin");
    setUnlocked(false);
    setPinInput("");
  }

  function openAddModal() {
    setEditingStudioId(null);
    setStudioForm({
      name: "",
      ownerName: "",
      city: "Hisar, Haryana",
      whatsapp: "91",
      instagram: "@",
      passcode: String(Math.floor(1000 + Math.random() * 9000)),
      plan: "Free Trial",
    });
    setShowStudioModal(true);
  }

  function openEditModal(st) {
    setEditingStudioId(st.id);
    setStudioForm({
      name: st.name || "",
      ownerName: st.ownerName || "",
      city: st.city || "",
      whatsapp: st.whatsapp || "",
      instagram: st.instagram || "",
      passcode: st.passcode || "1234",
      plan: st.plan || "Free Trial",
    });
    setShowStudioModal(true);
  }

  async function handleSaveStudio(e) {
    e.preventDefault();
    if (!studioForm.name.trim()) return;
    if (editingStudioId) {
      await updateStudio(editingStudioId, {
        ...studioForm,
        whatsapp: studioForm.whatsapp.replace(/\D/g, ""),
      });
      notify("Studio Updated!");
    } else {
      await createStudio(studioForm);
      notify("New Studio Created!");
    }
    setShowStudioModal(false);
    refresh();
  }

  async function handleToggleActive(st) {
    await updateStudio(st.id, { active: !st.active });
    notify(st.active ? `${st.name} Paused!` : `${st.name} Activated!`);
    refresh();
  }

  async function handleDeleteStudio(st) {
    if (!window.confirm(`"${st.name}" aur iski saari weddings delete karni hain?`)) return;
    await deleteStudio(st.id);
    notify("Studio Deleted");
    refresh();
  }

  async function handleSaveAdmin(e) {
    e.preventDefault();
    await saveAdminConfig(adminForm);
    setAdminCfg(adminForm);
    setShowAdminSettings(false);
    notify("Admin Settings Saved!");
  }

  function copyLink(url, label) {
    navigator.clipboard.writeText(url);
    notify(label);
  }

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="glass-card w-full max-w-sm rounded-3xl border border-slate-700/80 p-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00E5FF] to-blue-600 text-[#070B14] shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">
            ShadiSnap <span className="text-[#00E5FF]">HQ</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Super Admin Portal • {adminCfg?.brandName || "NexaFlow Studio"}
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-3">
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              placeholder="Enter Super Admin PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-center font-mono text-lg tracking-widest text-[#FFD54F] outline-none focus:border-[#00E5FF]"
            />
            {pinError && <p className="text-xs font-semibold text-rose-400">{pinError}</p>}
            <button
              type="submit"
              className="glow-cyan flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] py-3 text-sm font-extrabold text-[#070B14] transition hover:bg-cyan-300"
            >
              <KeyRound className="h-4 w-4" />
              Unlock Super Admin
            </button>
          </form>
          <p className="mt-4 text-[11px] text-slate-500">
            Default PIN: <span className="font-mono font-bold text-slate-300">9999</span> (andar se kabhi bhi change kar sakte ho)
          </p>
        </div>
      </div>
    );
  }

  const activeStudios = studios.filter((s) => s.active !== false).length;
  const bookingCount = leads.filter((l) => l.enquiredBooking).length;
  const filteredStudios = studios.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.city || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.ownerName || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#00E5FF] to-blue-600 text-[#070B14] shadow-lg shadow-cyan-500/20">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  ShadiSnap <span className="text-[#00E5FF]">Super Admin</span>
                </h1>
                <span className="hidden rounded-full border border-[#FFD54F]/30 bg-[#FFD54F]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#FFD54F] sm:inline-block">
                  {adminCfg?.brandName}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${isCloudEnabled ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                  {isCloudEnabled ? "CLOUD SYNC LIVE" : "LOCAL MODE"}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Apne saare client photo studios ko add, link share aur control karein
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {toast && (
              <span className="hidden rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-300 sm:inline-block">
                {toast}
              </span>
            )}
            <button
              onClick={() => setShowAdminSettings(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">Admin PIN</span>
            </button>
            <button
              onClick={handleLock}
              title="Lock HQ"
              className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-400 hover:text-rose-400"
            >
              <Lock className="h-4 w-4" />
            </button>
            <button
              onClick={openAddModal}
              className="glow-gold flex items-center gap-1.5 rounded-xl bg-[#FFD54F] px-4 py-2.5 text-xs font-extrabold text-[#070B14] transition hover:bg-amber-300 sm:text-sm"
            >
              <Plus className="h-4 w-4 stroke-[3]" />
              Add New Studio
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatCard
            icon={<Building2 className="h-5 w-5 text-[#00E5FF]" />}
            label="Total Studios"
            value={studios.length}
            sub={`${activeStudios} Active • ${studios.length - activeStudios} Paused`}
          />
          <StatCard
            icon={<Calendar className="h-5 w-5 text-blue-400" />}
            label="Total Weddings"
            value={weddings.length}
            sub="Across all studios"
          />
          <StatCard
            icon={<ImageIcon className="h-5 w-5 text-purple-400" />}
            label="Total Photos"
            value={totalPhotos}
            sub="AI Face Indexed"
          />
          <StatCard
            icon={<Users className="h-5 w-5 text-emerald-400" />}
            label="Guest Leads"
            value={leads.length}
            sub="Selfies captured"
          />
          <StatCard
            icon={<Sparkles className="h-5 w-5 text-[#FFD54F]" />}
            label="Booking Leads"
            value={bookingCount}
            sub="High-value enquiries"
          />
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Registered Photo Studios</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Har studio ka apna alag private link aur passcode hota hai — seedha WhatsApp par bhej do.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search studio, owner or city..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-2.5 pl-10 pr-4 text-xs text-white outline-none focus:border-[#00E5FF]"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredStudios.map((st) => {
            const stWeddings = weddings.filter((w) => (w.studioId || studios[0]?.id) === st.id);
            const stLink = `${window.location.origin}/s/${st.id}`;
            const waNum = (st.whatsapp || "").replace(/\D/g, "");
            const waText = encodeURIComponent(
              `Namaste ${st.ownerName || st.name} ji! Aapka *ShadiSnap AI* Studio Dashboard ready hai.\n\n🔗 Studio Link: ${stLink}\n🔑 Passcode: ${st.passcode}\n\nIs link se aap + New Wedding add karke QR Standee, AI Photo Sharing aur Dulha-Dulhan Album Selection live chala sakte hain! — ${adminCfg?.brandName || "NexaFlow Studio"}`
            );

            return (
              <div
                key={st.id}
                className={`glass-card flex flex-col justify-between rounded-2xl p-5 transition ${
                  st.active === false ? "border-rose-500/40 opacity-80" : "hover:border-[#00E5FF]/50"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-sm font-extrabold text-[#00E5FF]">
                        {st.initials || "ST"}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">{st.name}</h3>
                        <p className="text-xs text-slate-400">
                          {st.ownerName ? `${st.ownerName} • ` : ""}
                          {st.city}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        st.active === false
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {st.active === false ? "PAUSED" : "ACTIVE"}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500">Plan</span>
                      <p className="font-semibold text-[#FFD54F]">{st.plan || "Free Trial"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500">Studio Passcode</span>
                      <p className="font-mono font-bold text-white">{st.passcode}</p>
                    </div>
                    <div className="col-span-2 border-t border-slate-800 pt-2">
                      <span className="text-[10px] text-slate-500">Private Studio Link</span>
                      <p className="truncate font-mono text-[11px] text-[#00E5FF]">{stLink}</p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Weddings: <strong className="text-white">{stWeddings.length}</strong> • WhatsApp:{" "}
                    <strong className="text-slate-200">{st.whatsapp || "Not set"}</strong>
                  </p>
                </div>

                <div className="mt-5 space-y-2 border-t border-slate-800 pt-4">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => copyLink(stLink, `${st.name} Link Copied!`)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-2 text-xs font-bold text-slate-200 hover:border-[#00E5FF]"
                    >
                      <Copy className="h-3.5 w-3.5 text-[#00E5FF]" />
                      Copy Link
                    </button>
                    <a
                      href={`https://wa.me/${waNum.startsWith("91") ? waNum : `91${waNum}`}?text=${waText}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 py-2 text-xs font-extrabold text-[#070B14] hover:bg-emerald-400"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Send Access
                    </a>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => navigate(`/s/${st.id}?admin=1`)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#00E5FF]/15 py-2 text-xs font-bold text-[#00E5FF] hover:bg-[#00E5FF]/25"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Dashboard
                    </button>
                    <button
                      onClick={() => handleToggleActive(st)}
                      title={st.active === false ? "Activate Studio" : "Pause / Suspend Studio"}
                      className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-amber-400 hover:text-amber-300"
                    >
                      {st.active === false ? (
                        <PlayCircle className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <PauseCircle className="h-4 w-4 text-amber-400" />
                      )}
                    </button>
                    <button
                      onClick={() => openEditModal(st)}
                      title="Edit Studio"
                      className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:border-[#00E5FF] hover:text-[#00E5FF]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteStudio(st)}
                      title="Delete Studio"
                      className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-400 hover:border-rose-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {showStudioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md rounded-3xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">
                {editingStudioId ? "Edit Client Studio" : "+ Add New Photo Studio"}
              </h3>
              <button
                onClick={() => setShowStudioModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveStudio} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300">Studio Name *</label>
                <input
                  required
                  placeholder="e.g., Sharma Digital Films"
                  value={studioForm.name}
                  onChange={(e) => setStudioForm({ ...studioForm, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">Owner Name</label>
                  <input
                    placeholder="e.g., Rohit Sharma"
                    value={studioForm.ownerName}
                    onChange={(e) => setStudioForm({ ...studioForm, ownerName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">City</label>
                  <input
                    value={studioForm.city}
                    onChange={(e) => setStudioForm({ ...studioForm, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">WhatsApp (with 91)</label>
                  <input
                    placeholder="919876543210"
                    value={studioForm.whatsapp}
                    onChange={(e) => setStudioForm({ ...studioForm, whatsapp: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Login Passcode (PIN)</label>
                  <input
                    required
                    maxLength={6}
                    value={studioForm.passcode}
                    onChange={(e) => setStudioForm({ ...studioForm, passcode: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm font-bold text-[#FFD54F] outline-none focus:border-[#FFD54F]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">Instagram</label>
                  <input
                    placeholder="@studiohandle"
                    value={studioForm.instagram}
                    onChange={(e) => setStudioForm({ ...studioForm, instagram: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Subscription Plan</label>
                  <select
                    value={studioForm.plan}
                    onChange={(e) => setStudioForm({ ...studioForm, plan: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                  >
                    {PLANS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                <p className="text-[11px] font-bold text-[#00E5FF]">Own Cloudinary Storage (Optional — Free 25 Credits/Studio)</p>
                <p className="text-[10px] text-slate-400">Khali chhodoge toh aapka default Cloudinary use hoga.</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <input placeholder="Cloud Name (e.g. dxyz123)" value={studioForm.cloudinaryCloudName || ""} onChange={(e) => setStudioForm({ ...studioForm, cloudinaryCloudName: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white outline-none focus:border-[#00E5FF]" />
                  <input placeholder="Unsigned Preset" value={studioForm.cloudinaryUploadPreset || ""} onChange={(e) => setStudioForm({ ...studioForm, cloudinaryUploadPreset: e.target.value })} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white outline-none focus:border-[#00E5FF]" />
                </div>
              </div>
              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-[#FFD54F] py-3 text-sm font-extrabold text-[#070B14] transition hover:bg-amber-300"
              >
                {editingStudioId ? "Save Studio Changes" : "Create Studio & Generate Link"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showAdminSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm rounded-3xl border border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Super Admin Settings</h3>
              <button
                onClick={() => setShowAdminSettings(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAdmin} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300">Your Agency Name</label>
                <input
                  value={adminForm.brandName || ""}
                  onChange={(e) => setAdminForm({ ...adminForm, brandName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">Super Admin PIN</label>
                <input
                  required
                  maxLength={8}
                  value={adminForm.adminPin || ""}
                  onChange={(e) => setAdminForm({ ...adminForm, adminPin: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 font-mono text-sm font-bold text-[#FFD54F] outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300">
                  Your Support WhatsApp (for paused studios)
                </label>
                <input
                  value={adminForm.supportWhatsapp || ""}
                  onChange={(e) => setAdminForm({ ...adminForm, supportWhatsapp: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] py-3 text-sm font-extrabold text-[#070B14]"
              >
                <Check className="h-4 w-4" /> Save Settings
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400">{label}</span>
        <div className="rounded-lg bg-slate-800/80 p-2">{icon}</div>
      </div>
      <p className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">{value}</p>
      <p className="mt-1 text-[11px] text-slate-500">{sub}</p>
    </div>
  );
}