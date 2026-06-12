"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fleet, type Car, type CarCreatePayload } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn, exportCSV, resolveImg } from "@/lib/utils";
import {
  MagnifyingGlass, Plus, PencilSimple, CalendarCheck, DotsThree, X,
  Car as CarIcon, DownloadSimple, FunnelSimple, Trash, CaretLeft, CaretRight,
  Images, ArrowUpRight, Tag, Users, GasPump, GearSix, Door,
} from "@phosphor-icons/react";

const CATEGORIES = ["All", "economy", "premium", "suv", "luxury", "van"];
const STATUSES   = ["All", "available", "rented", "maintenance"];

function utilPct(plate: string): number {
  const n = plate.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return (n % 55) + 40;
}

// ── Shared form fields ────────────────────────────────────────────────────────

const EMPTY_FORM: CarCreatePayload = {
  name: "", brand: "", model: "", year: new Date().getFullYear(),
  category: "luxury", fuel_type: "petrol", transmission: "automatic",
  seats: 5, doors: 4, daily_rate: 200, deposit_amount: 1000,
  color: "", mileage: 0, license_plate: "",
  description: "", features: [], images: [],
};

interface CarFormProps {
  form: CarCreatePayload;
  step: number;
  setForm: React.Dispatch<React.SetStateAction<CarCreatePayload>>;
  featInput: string;
  setFeatInput: (v: string) => void;
  imgInput: string;
  setImgInput: (v: string) => void;
}

function CarFormStep({ form, step, setForm, featInput, setFeatInput, imgInput, setImgInput }: CarFormProps) {
  const [imgMode, setImgMode]         = useState<"file" | "url">("file");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  function set<K extends keyof CarCreatePayload>(key: K, val: CarCreatePayload[K]) {
    setForm(f => ({ ...f, [key]: val }));
  }

  function addFeature() {
    const v = featInput.trim();
    if (v && !form.features.includes(v)) set("features", [...form.features, v]);
    setFeatInput("");
  }

  function addImage() {
    const v = imgInput.trim();
    if (v && !form.images.includes(v)) set("images", [...form.images, v]);
    setImgInput("");
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");
    setIsUploading(true);
    try {
      const { url } = await fleet.uploadImage(file);
      if (!form.images.includes(url)) set("images", [...form.images, url]);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  }

  const inputCls  = "w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400";
  const labelCls  = "block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5";
  const selectCls = "w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-400";

  if (step === 0) return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Brand *</label>
          <input value={form.brand} onChange={e => set("brand", e.target.value)} placeholder="e.g. BMW" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Model *</label>
          <input value={form.model} onChange={e => set("model", e.target.value)} placeholder="e.g. M5 Competition" className={inputCls} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Year *</label>
          <input type="number" value={form.year} onChange={e => set("year", Number(e.target.value))} placeholder="2024" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>License Plate *</label>
          <input value={form.license_plate} onChange={e => set("license_plate", e.target.value.toUpperCase())} placeholder="VLX-XXX" className={cn(inputCls, "font-mono")} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Category</label>
          <select value={form.category} onChange={e => set("category", e.target.value)} className={selectCls}>
            {["economy","premium","suv","luxury","van"].map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Color</label>
          <input value={form.color} onChange={e => set("color", e.target.value)} placeholder="e.g. Carbon Black" className={inputCls} />
        </div>
      </div>
    </div>
  );

  if (step === 1) return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Daily Rate ($) *</label>
          <input type="number" value={form.daily_rate} onChange={e => set("daily_rate", Number(e.target.value))} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Deposit ($) *</label>
          <input type="number" value={form.deposit_amount} onChange={e => set("deposit_amount", Number(e.target.value))} className={inputCls} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Fuel Type</label>
          <select value={form.fuel_type} onChange={e => set("fuel_type", e.target.value)} className={selectCls}>
            {["petrol","diesel","electric","hybrid"].map(f => <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Transmission</label>
          <select value={form.transmission} onChange={e => set("transmission", e.target.value)} className={selectCls}>
            {["automatic","manual"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className={labelCls}>Seats</label>
          <input type="number" min={1} max={9} value={form.seats} onChange={e => set("seats", Number(e.target.value))} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Doors</label>
          <input type="number" min={2} max={5} value={form.doors} onChange={e => set("doors", Number(e.target.value))} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Mileage (km)</label>
          <input type="number" min={0} value={form.mileage} onChange={e => set("mileage", Number(e.target.value))} className={inputCls} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div>
        <label className={labelCls}>Description</label>
        <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3} placeholder="Describe the vehicle..."
          className="w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 resize-none" />
      </div>
      <div>
        <label className={labelCls}>Features</label>
        <div className="flex gap-2 mb-2">
          <input value={featInput} onChange={e => setFeatInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addFeature())}
            placeholder="e.g. Heated Seats" className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400" />
          <button onClick={addFeature} className="px-3 py-2 text-xs bg-amber-50 text-amber-700 rounded-lg border border-amber-200 hover:bg-amber-100">Add</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {form.features.map(f => (
            <span key={f} className="flex items-center gap-1 px-2 py-0.5 bg-gray-100 border border-gray-200 rounded-full text-xs text-gray-600">
              {f}
              <button onClick={() => set("features", form.features.filter(x => x !== f))} className="text-gray-400 hover:text-gray-600"><X size={9} /></button>
            </span>
          ))}
        </div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className={labelCls}>Images</label>
          <div className="flex bg-gray-100 rounded-lg p-0.5">
            <button onClick={() => setImgMode("file")}
              className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all", imgMode === "file" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700")}>
              Upload
            </button>
            <button onClick={() => setImgMode("url")}
              className={cn("px-3 py-1 text-xs font-medium rounded-md transition-all", imgMode === "url" ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700")}>
              URL
            </button>
          </div>
        </div>

        {imgMode === "file" ? (
          <label className={cn("flex flex-col items-center justify-center w-full h-24 border-2 border-dashed rounded-lg cursor-pointer transition-all",
            isUploading ? "border-amber-300 bg-amber-50" : "border-gray-200 bg-gray-50 hover:border-amber-300 hover:bg-amber-50/50")}>
            {isUploading ? (
              <span className="text-xs text-amber-600 font-medium">Uploading...</span>
            ) : (
              <>
                <DownloadSimple size={20} className="text-gray-400 mb-1" weight="bold" />
                <span className="text-xs text-gray-500">Click to upload <span className="text-amber-600 font-medium">JPEG, PNG, WebP</span></span>
                <span className="text-[10px] text-gray-400 mt-0.5">Max 10 MB</span>
              </>
            )}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
          </label>
        ) : (
          <div className="flex gap-2">
            <input value={imgInput} onChange={e => setImgInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addImage())}
              placeholder="https://..." className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400" />
            <button onClick={addImage} className="px-3 py-2 text-xs bg-amber-50 text-amber-700 rounded-lg border border-amber-200 hover:bg-amber-100">Add</button>
          </div>
        )}

        {uploadError && <p className="mt-1.5 text-xs text-red-600">{uploadError}</p>}

        {form.images.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {form.images.map((img, idx) => (
              <div key={img} className="relative group rounded-lg overflow-hidden border border-gray-200 h-20">
                <img src={resolveImg(img)} alt={`Image ${idx + 1}`} className="w-full h-full object-cover" />
                <button
                  onClick={() => set("images", form.images.filter(x => x !== img))}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <X size={9} weight="bold" />
                </button>
                {idx === 0 && <span className="absolute bottom-1 left-1 text-[9px] bg-amber-500 text-white px-1 py-0.5 rounded font-medium">Cover</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Car Details Modal (carousel) ──────────────────────────────────────────────

function CarDetailsModal({ car, onClose, onEdit }: { car: Car; onClose: () => void; onEdit: () => void }) {
  const [imgIdx, setImgIdx] = useState(0);
  const router = useRouter();
  const images = car.images?.length ? car.images : [];

  const prev = () => setImgIdx(i => (i - 1 + images.length) % images.length);
  const next = () => setImgIdx(i => (i + 1) % images.length);

  const statusVariant =
    car.status === "available"   ? "success" :
    car.status === "rented"      ? "warning" :
    car.status === "maintenance" ? "info"    : "default";

  const specs = [
    { icon: <Tag size={13} />,     label: "Category",     value: car.category.charAt(0).toUpperCase() + car.category.slice(1) },
    { icon: <GasPump size={13} />, label: "Fuel",         value: car.fuel_type.charAt(0).toUpperCase() + car.fuel_type.slice(1) },
    { icon: <GearSix size={13} />, label: "Transmission", value: car.transmission === "automatic" || car.transmission === "auto" ? "Automatic" : "Manual" },
    { icon: <Users size={13} />,   label: "Seats",        value: `${car.seats} seats` },
    { icon: <Door size={13} />,    label: "Doors",        value: `${car.doors} doors` },
    { icon: <CarIcon size={13} />, label: "Mileage",      value: `${(car.mileage ?? 0).toLocaleString()} km` },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Image carousel */}
        <div className="relative h-64 bg-gray-100 flex-shrink-0">
          {images.length > 0 ? (
            <>
              <img
                src={resolveImg(images[imgIdx])}
                alt={`${car.name} - image ${imgIdx + 1}`}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button onClick={prev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors backdrop-blur-sm">
                    <CaretLeft size={14} weight="bold" />
                  </button>
                  <button onClick={next}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors backdrop-blur-sm">
                    <CaretRight size={14} weight="bold" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_, i) => (
                      <button key={i} onClick={() => setImgIdx(i)}
                        className={cn("w-1.5 h-1.5 rounded-full transition-all", i === imgIdx ? "bg-white w-4" : "bg-white/50")} />
                    ))}
                  </div>
                  <div className="absolute top-3 left-3 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-lg">
                    <Images size={11} className="inline mr-1" />{imgIdx + 1} / {images.length}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <CarIcon size={48} className="text-gray-300" />
            </div>
          )}
          {/* Thumbnail strip */}
          {images.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 flex gap-1.5 p-2 bg-gradient-to-t from-black/60 to-transparent overflow-x-auto">
              {images.map((img, i) => (
                <button key={i} onClick={() => setImgIdx(i)}
                  className={cn("flex-shrink-0 w-12 h-10 rounded overflow-hidden border-2 transition-all",
                    i === imgIdx ? "border-amber-400" : "border-white/30 hover:border-white/70")}>
                  <img src={resolveImg(img)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <button onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors backdrop-blur-sm">
            <X size={14} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display font-bold text-gray-900 text-xl">{car.name}</h2>
              <p className="text-sm text-gray-400 mt-0.5">{car.year} &middot; <span className="font-mono">{car.license_plate}</span></p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant={statusVariant}>{car.status}</Badge>
              <span className="font-mono font-bold text-[#d4a234] text-lg">${car.daily_rate}<span className="text-xs text-gray-400 font-normal">/day</span></span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            {specs.map(s => (
              <div key={s.label} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="flex items-center gap-1.5 text-gray-400 mb-1">{s.icon}</div>
                <p className="text-[10px] text-gray-400 uppercase tracking-wide">{s.label}</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{s.value}</p>
              </div>
            ))}
          </div>

          {car.description && (
            <p className="text-sm text-gray-600 mb-4 leading-relaxed">{car.description}</p>
          )}

          {car.features?.length > 0 && (
            <div className="mb-4">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Features</p>
              <div className="flex flex-wrap gap-1.5">
                {car.features.map(f => (
                  <span key={f} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs border border-gray-200">{f}</span>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
            <Button variant="outline" size="sm" className="flex-1" onClick={onEdit}>
              <PencilSimple size={13} /> Edit Vehicle
            </Button>
            <Button variant="outline" size="sm" className="flex-1"
              onClick={() => { onClose(); router.push(`/admin/bookings?search=${encodeURIComponent(car.name)}`); }}>
              <CalendarCheck size={13} /> View Bookings
            </Button>
            <a href={`/cars/${car.id}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-500 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 transition-all">
              <ArrowUpRight size={13} /> Public Page
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Delete Confirm Modal ──────────────────────────────────────────────────────

function DeleteConfirmModal({ car, onClose, onConfirm, isPending }: {
  car: Car; onClose: () => void; onConfirm: () => void; isPending: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
            <Trash size={18} className="text-red-500" />
          </div>
          <div>
            <h3 className="font-display font-bold text-gray-900">Delete Vehicle</h3>
            <p className="text-xs text-gray-400">This action cannot be undone</p>
          </div>
        </div>
        <p className="text-sm text-gray-600 mb-5">
          Are you sure you want to permanently delete <span className="font-semibold text-gray-900">{car.name}</span> ({car.license_plate})?
        </p>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose} disabled={isPending}>Cancel</Button>
          <Button variant="danger" className="flex-1" onClick={onConfirm} disabled={isPending}>
            {isPending ? "Deleting..." : "Delete Vehicle"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Add Car Modal ─────────────────────────────────────────────────────────────

function AddCarModal({ onClose }: { onClose: () => void }) {
  const [step, setStep]           = useState(0);
  const [form, setForm]           = useState<CarCreatePayload>(EMPTY_FORM);
  const [featInput, setFeatInput] = useState("");
  const [imgInput, setImgInput]   = useState("");
  const [error, setError]         = useState("");
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: CarCreatePayload) => fleet.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["fleet-list"] }); onClose(); },
    onError: (err: Error) => setError(err.message),
  });

  const steps = ["Basic Info", "Specs & Pricing", "Photos & Details"];

  return (
    <CarModal
      title="Add New Vehicle"
      step={step} setStep={setStep} steps={steps}
      form={form} setForm={setForm}
      featInput={featInput} setFeatInput={setFeatInput}
      imgInput={imgInput} setImgInput={setImgInput}
      error={error}
      isPending={mutation.isPending}
      submitLabel="Add Vehicle"
      onSubmit={() => {
        setError("");
        mutation.mutate({ ...form, name: `${form.brand} ${form.model}`.trim() });
      }}
      onClose={onClose}
    />
  );
}

// ── Edit Car Modal ────────────────────────────────────────────────────────────

function EditCarModal({ car, onClose }: { car: Car; onClose: () => void }) {
  const [step, setStep]           = useState(0);
  const [form, setForm]           = useState<CarCreatePayload>({
    name: car.name, brand: car.brand, model: car.model, year: car.year,
    category: car.category, fuel_type: car.fuel_type, transmission: car.transmission,
    seats: car.seats, doors: car.doors, daily_rate: Number(car.daily_rate),
    deposit_amount: Number(car.deposit_amount ?? 0), color: car.color ?? "",
    mileage: car.mileage ?? 0, license_plate: car.license_plate,
    description: car.description ?? "", features: car.features ?? [], images: car.images ?? [],
  });
  const [featInput, setFeatInput] = useState("");
  const [imgInput, setImgInput]   = useState("");
  const [error, setError]         = useState("");
  const qc = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: Partial<CarCreatePayload>) => fleet.update(String(car.id), data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["fleet-list"] }); onClose(); },
    onError: (err: Error) => setError(err.message),
  });

  const steps = ["Basic Info", "Specs & Pricing", "Photos & Details"];

  return (
    <CarModal
      title="Edit Vehicle"
      step={step} setStep={setStep} steps={steps}
      form={form} setForm={setForm}
      featInput={featInput} setFeatInput={setFeatInput}
      imgInput={imgInput} setImgInput={setImgInput}
      error={error}
      isPending={mutation.isPending}
      submitLabel="Save Changes"
      onSubmit={() => {
        setError("");
        mutation.mutate({ ...form, name: `${form.brand} ${form.model}`.trim() });
      }}
      onClose={onClose}
    />
  );
}

// ── Shared modal shell ────────────────────────────────────────────────────────

function CarModal({
  title, step, setStep, steps, form, setForm,
  featInput, setFeatInput, imgInput, setImgInput,
  error, isPending, submitLabel, onSubmit, onClose,
}: {
  title: string; step: number; setStep: (fn: (s: number) => number) => void;
  steps: string[]; form: CarCreatePayload; setForm: React.Dispatch<React.SetStateAction<CarCreatePayload>>;
  featInput: string; setFeatInput: (v: string) => void;
  imgInput: string; setImgInput: (v: string) => void;
  error: string; isPending: boolean; submitLabel: string;
  onSubmit: () => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white border border-gray-200 rounded-2xl shadow-2xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display font-bold text-gray-900 text-xl">{title}</h2>
            <p className="text-sm text-gray-400 mt-0.5">Step {step + 1} of 3: {steps[step]}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center">
            <X size={16} className="text-gray-400" />
          </button>
        </div>

        <div className="flex gap-2 mb-6">
          {steps.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={cn("h-0.5 rounded-full mb-1.5", i <= step ? "bg-[#d4a234]" : "bg-gray-200")} />
              <p className={cn("text-xs font-medium", i <= step ? "text-[#d4a234]" : "text-gray-400")}>{s}</p>
            </div>
          ))}
        </div>

        <CarFormStep
          form={form} step={step} setForm={setForm}
          featInput={featInput} setFeatInput={setFeatInput}
          imgInput={imgInput} setImgInput={setImgInput}
        />

        {error && <p className="mt-3 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}

        <div className="flex gap-3 mt-6">
          <Button variant="outline" className="flex-1" onClick={step === 0 ? onClose : () => setStep(s => s - 1)}>
            {step === 0 ? "Cancel" : "Back"}
          </Button>
          {step < 2 ? (
            <Button variant="primary" className="flex-1" onClick={() => setStep(s => s + 1)}
              disabled={step === 0 && (!form.brand || !form.model || !form.license_plate)}>
              Continue
            </Button>
          ) : (
            <Button variant="primary" className="flex-1" onClick={onSubmit} disabled={isPending}>
              {isPending ? "Saving..." : submitLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Fleet Cards Skeleton ──────────────────────────────────────────────────────

function CarSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse">
      <div className="h-36 bg-gray-100" />
      <div className="p-3.5 space-y-2">
        <div className="h-4 w-3/4 rounded bg-gray-100" />
        <div className="h-3 w-1/2 rounded bg-gray-100" />
        <div className="h-6 w-1/3 rounded bg-gray-100" />
        <div className="h-1.5 rounded-full bg-gray-100" />
        <div className="flex gap-1.5 mt-1">
          <div className="flex-1 h-7 rounded-lg bg-gray-100" />
          <div className="flex-1 h-7 rounded-lg bg-gray-100" />
          <div className="w-7 h-7 rounded-lg bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

// ── Dropdown Menu ─────────────────────────────────────────────────────────────

function CardDropdown({ car, onDetails, onEdit, onDelete, onClose }: {
  car: Car; onDetails: () => void; onEdit: () => void; onDelete: () => void; onClose: () => void;
}) {
  return (
    <div className="absolute right-0 bottom-full mb-1 z-20 w-40 bg-white border border-gray-200 rounded-xl shadow-lg py-1 overflow-hidden">
      <button onClick={() => { onClose(); onDetails(); }}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors">
        <Images size={13} className="text-gray-400" /> View Details
      </button>
      <button onClick={() => { onClose(); onEdit(); }}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors">
        <PencilSimple size={13} className="text-gray-400" /> Edit Vehicle
      </button>
      <a href={`/cars/${car.id}`} target="_blank" rel="noopener noreferrer"
        className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        onClick={onClose}>
        <ArrowUpRight size={13} className="text-gray-400" /> Public Page
      </a>
      <div className="my-1 border-t border-gray-100" />
      <button onClick={() => { onClose(); onDelete(); }}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors">
        <Trash size={13} /> Delete
      </button>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function FleetPage() {
  const router = useRouter();
  const [search, setSearch]             = useState("");
  const [category, setCategory]         = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal]       = useState(false);
  const [editCar, setEditCar]           = useState<Car | null>(null);
  const [detailsCar, setDetailsCar]     = useState<Car | null>(null);
  const [deleteCar, setDeleteCar]       = useState<Car | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [page, setPage]                 = useState(1);
  const PAGE_SIZE = 12;

  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["fleet-list"],
    queryFn: () => fleet.list({ page_size: "100" }),
    staleTime: 30_000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => fleet.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["fleet-list"] }); setDeleteCar(null); },
  });

  const cars: Car[] = data?.results ?? [];

  const stats = [
    { label: "Total",       value: cars.length,                                         color: "text-gray-900" },
    { label: "Available",   value: cars.filter(c => c.status === "available").length,   color: "text-emerald-600" },
    { label: "Rented",      value: cars.filter(c => c.status === "rented").length,      color: "text-amber-600" },
    { label: "Maintenance", value: cars.filter(c => c.status === "maintenance").length, color: "text-sky-600" },
  ];

  const filtered = cars.filter(car => {
    const matchSearch = car.name.toLowerCase().includes(search.toLowerCase()) ||
      car.license_plate.toLowerCase().includes(search.toLowerCase());
    const matchCat    = category === "All" || car.category.toLowerCase() === category.toLowerCase();
    const matchStatus = statusFilter === "All" || car.status.toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchCat && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleExport() {
    exportCSV("fleet.csv", cars.map(c => ({
      ID: c.id, Name: c.name, Brand: c.brand, Model: c.model, Year: c.year,
      Category: c.category, "Fuel Type": c.fuel_type, Transmission: c.transmission,
      Seats: c.seats, Doors: c.doors, "Daily Rate": c.daily_rate,
      "Deposit": c.deposit_amount, Status: c.status, "License Plate": c.license_plate,
      Mileage: c.mileage,
    })));
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-gray-900 text-2xl">Fleet Management</h1>
          <p className="text-sm text-gray-400 mt-1">Manage and monitor your entire vehicle fleet</p>
        </div>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <Plus size={16} weight="bold" />
          Add Vehicle
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between shadow-sm">
            <div>
              <p className="text-xs text-gray-400">{s.label}</p>
              <p className={`font-display text-2xl font-bold mt-0.5 ${s.color}`}>{isLoading ? "—" : s.value}</p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center">
              <CarIcon size={18} className="text-gray-400" />
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-3 mb-5 flex flex-wrap items-center gap-3 shadow-sm">
        <div className="relative flex-1 min-w-48">
          <MagnifyingGlass size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or plate..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400" />
        </div>
        <div className="flex items-center gap-2">
          <FunnelSimple size={14} className="text-gray-400" />
          <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-400">
            {CATEGORIES.map(c => <option key={c}>{c === "All" ? "All" : c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-400">
            {STATUSES.map(s => <option key={s}>{s === "All" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <DownloadSimple size={14} />
          Export CSV
        </Button>
      </div>

      {/* Fleet Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5" onClick={() => setOpenDropdown(null)}>
        {isLoading
          ? Array(8).fill(0).map((_, i) => <CarSkeleton key={i} />)
          : paginated.map(car => {
              const statusVariant =
                car.status === "available"   ? "success" :
                car.status === "rented"      ? "warning" :
                car.status === "maintenance" ? "info"    : "default";
              const util = utilPct(car.license_plate);
              const isDropOpen = openDropdown === car.id;

              return (
                <div key={car.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-300 hover:shadow-md transition-all group">
                  {/* Clickable image area opens details */}
                  <div className="relative h-36 cursor-pointer" onClick={() => setDetailsCar(car)}>
                    {car.images?.[0] ? (
                      <img src={resolveImg(car.images[0])} alt={car.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                        <CarIcon size={32} className="text-gray-300" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <Badge variant={statusVariant}>{car.status}</Badge>
                    </div>
                    {car.images && car.images.length > 1 && (
                      <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1">
                        <Images size={9} />{car.images.length}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  </div>

                  <div className="p-3.5">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1">{car.name}</h3>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs text-gray-400">{car.year}</span>
                      <span className="font-mono text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                        {car.license_plate}
                      </span>
                    </div>
                    <div className="mb-3">
                      <span className="font-mono text-sm font-bold text-[#d4a234]">
                        ${car.daily_rate}<span className="text-xs text-gray-400 font-normal">/day</span>
                      </span>
                    </div>
                    <div className="mb-3.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-gray-400">Utilization</span>
                        <span className="text-[10px] font-semibold text-gray-600">{util}%</span>
                      </div>
                      <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={cn("h-full rounded-full", util >= 80 ? "bg-emerald-500" : util >= 50 ? "bg-[#d4a234]" : "bg-red-400")}
                          style={{ width: `${util}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setEditCar(car)}
                        className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg border border-gray-200 text-[10px] font-medium text-gray-500 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 transition-all">
                        <PencilSimple size={11} /> Edit
                      </button>
                      <button
                        onClick={() => { router.push(`/admin/bookings?search=${encodeURIComponent(car.name)}`); }}
                        className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg border border-gray-200 text-[10px] font-medium text-gray-500 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 transition-all">
                        <CalendarCheck size={11} /> Bookings
                      </button>
                      <div className="relative">
                        <button
                          onClick={e => { e.stopPropagation(); setOpenDropdown(isDropOpen ? null : car.id); }}
                          className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:bg-gray-100 transition-all">
                          <DotsThree size={13} weight="bold" />
                        </button>
                        {isDropOpen && (
                          <CardDropdown
                            car={car}
                            onDetails={() => setDetailsCar(car)}
                            onEdit={() => setEditCar(car)}
                            onDelete={() => setDeleteCar(car)}
                            onClose={() => setOpenDropdown(null)}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
      </div>

      {/* Empty state */}
      {!isLoading && filtered.length === 0 && (
        <div className="py-16 text-center bg-white rounded-xl border border-gray-200 shadow-sm">
          <CarIcon size={32} className="mx-auto mb-3 text-gray-300" />
          <p className="font-medium text-gray-400 text-sm">No vehicles found</p>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && filtered.length > 0 && (
        <div className="flex items-center justify-between bg-white rounded-xl border border-gray-200 px-5 py-3.5 shadow-sm">
          <p className="text-xs text-gray-400">
            Showing <span className="font-semibold text-gray-900">{paginated.length}</span> of{" "}
            <span className="font-semibold text-gray-900">{filtered.length}</span> vehicles
          </p>
          <div className="flex gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={cn("w-7 h-7 rounded-lg text-xs font-medium transition-all",
                  page === p ? "bg-[#d4a234] text-white" : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                )}>
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {showModal && <AddCarModal onClose={() => setShowModal(false)} />}
      {editCar && <EditCarModal car={editCar} onClose={() => setEditCar(null)} />}
      {detailsCar && (
        <CarDetailsModal
          car={detailsCar}
          onClose={() => setDetailsCar(null)}
          onEdit={() => { setDetailsCar(null); setEditCar(detailsCar); }}
        />
      )}
      {deleteCar && (
        <DeleteConfirmModal
          car={deleteCar}
          onClose={() => setDeleteCar(null)}
          onConfirm={() => deleteMutation.mutate(String(deleteCar.id))}
          isPending={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
