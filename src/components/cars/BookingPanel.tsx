"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import {
  MapPin, CalendarBlank, CaretDown, ShieldCheck, Clock, Headset,
  NavigationArrow, Baby, Umbrella, CheckCircle, Minus, Plus,
  SignIn, WarningCircle, X, User, Phone, IdentificationCard,
  CloudArrowUp, ArrowLeft, ArrowRight, Car as CarIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { formatPrice, cn } from "@/lib/utils";
import { bookings, auth } from "@/lib/api";
import type { Car } from "@/types";
import type { User as ApiUser } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AddOn { id: string; label: string; description: string; price: number; icon: React.ReactNode; }

// ─── Helpers ──────────────────────────────────────────────────────────────────

function daysBetween(start: string, end: string): number {
  if (!start || !end) return 0;
  const diff = new Date(end).getTime() - new Date(start).getTime();
  return diff <= 0 ? 0 : Math.ceil(diff / 86400000);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function InputField({ label, icon, type = "text", value, onChange, placeholder, min, readOnly }: {
  label: string; icon?: React.ReactNode; type?: string; value: string;
  onChange?: (v: string) => void; placeholder?: string; min?: string; readOnly?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#4A5568] mb-1.5 tracking-wide uppercase">{label}</label>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C0392B] pointer-events-none">{icon}</div>}
        <input
          type={type} value={value} min={min} readOnly={readOnly}
          onChange={e => onChange?.(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "w-full py-2.5 text-sm border border-[#E2E8F0] rounded-lg bg-[#F4F6F9] transition-all text-[#1A202C] placeholder-[#A0AEC0]",
            icon ? "pl-9 pr-3" : "px-3",
            readOnly
              ? "opacity-60 cursor-default"
              : "focus:bg-white focus:outline-none focus:border-[#C0392B] focus:ring-2 focus:ring-[#C0392B]/10"
          )}
        />
      </div>
    </div>
  );
}

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepBar({ step }: { step: number }) {
  const steps = ["Personal Info", "Documents", "Confirm"];
  return (
    <div className="flex items-center gap-0 mb-7">
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = step > idx;
        const active = step === idx;
        return (
          <div key={label} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all",
                done   ? "bg-[#C0392B] border-[#C0392B] text-white" :
                active ? "bg-white border-[#C0392B] text-[#C0392B]" :
                         "bg-white border-[#E2E8F0] text-[#A0AEC0]"
              )}>
                {done ? <CheckCircle weight="fill" className="w-4 h-4" /> : idx}
              </div>
              <span className={cn(
                "text-[10px] mt-1 font-medium whitespace-nowrap",
                active ? "text-[#C0392B]" : done ? "text-[#4A5568]" : "text-[#A0AEC0]"
              )}>{label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={cn(
                "flex-1 h-0.5 mx-1.5 mt-[-10px] transition-all",
                done ? "bg-[#C0392B]" : "bg-[#E2E8F0]"
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Booking Verification Modal ────────────────────────────────────────────────

interface ModalProps {
  car: Car;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  returnLocation: string;
  selectedAddOns: Set<string>;
  addOns: AddOn[];
  days: number;
  grandTotal: number;
  depositAmount: number;
  onClose: () => void;
  onSuccess: (id: string) => void;
}

function BookingVerificationModal({
  car, pickupDate, returnDate, pickupLocation, returnLocation,
  selectedAddOns, addOns, days, grandTotal, depositAmount,
  onClose, onSuccess,
}: ModalProps) {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<ApiUser | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Step 1 – personal info
  const [fullName, setFullName]   = useState("");
  const [phone, setPhone]         = useState("");

  // Step 2 – documents
  const [licenseNumber, setLicenseNumber] = useState("");
  const [licenseExpiry, setLicenseExpiry] = useState("");
  const [licenseFile, setLicenseFile]     = useState<File | null>(null);
  const [licensePreview, setLicensePreview] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // Shared
  const [error, setError]       = useState("");
  const [saving, setSaving]     = useState(false);

  // Load profile to pre-fill
  useEffect(() => {
    auth.me().then(me => {
      setProfile(me);
      setFullName(me.full_name || "");
      setPhone(me.phone || "");
      setLicenseNumber(me.license_number || "");
      setLicenseExpiry(me.license_expiry || "");
    }).catch(() => {}).finally(() => setLoadingProfile(false));
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLicenseFile(file);
    setLicensePreview(URL.createObjectURL(file));
    setError("");
  }

  async function handleNextStep1() {
    setError("");
    if (!fullName.trim()) return setError("Please enter your full name.");
    if (!phone.trim())    return setError("Please enter your phone number.");
    setSaving(true);
    try {
      await auth.updateMe({ full_name: fullName.trim(), phone: phone.trim() });
      setStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleNextStep2() {
    setError("");
    if (!licenseNumber.trim()) return setError("Please enter your license number.");
    if (!licenseExpiry)        return setError("Please enter your license expiry date.");
    setSaving(true);
    try {
      // Upload photo if chosen
      if (licenseFile) {
        setUploadingPhoto(true);
        await auth.uploadLicense(licenseFile);
        setUploadingPhoto(false);
      }
      // Save license details
      await auth.updateMe({ license_number: licenseNumber.trim(), license_expiry: licenseExpiry });
      setStep(3);
    } catch (e) {
      setUploadingPhoto(false);
      setError(e instanceof Error ? e.message : "Failed to save documents. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const bookMutation = useMutation({
    mutationFn: () => bookings.create({
      car_id:          car.id,
      pickup_date:     pickupDate,
      return_date:     returnDate,
      pickup_location: pickupLocation,
      return_location: returnLocation || pickupLocation,
      add_ons: addOns.filter(a => selectedAddOns.has(a.id)).map(a => ({ name: a.label, price_per_day: a.price })),
    }),
    onSuccess: b => onSuccess(String(b.id).slice(0, 8).toUpperCase()),
    onError:   (e: Error) => setError(e.message || "Booking failed. Please try again."),
  });

  const selectedAddOnItems = addOns.filter(a => selectedAddOns.has(a.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90dvh] flex flex-col"
      >
        {/* Modal header */}
        <div className="bg-gradient-to-r from-[#1A1A2E] to-[#16213E] px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="font-display font-bold text-white text-lg">Complete Your Booking</h2>
            <p className="text-white/50 text-xs mt-0.5">{car.name} &middot; {days} day{days !== 1 ? "s" : ""} &middot; {formatPrice(grandTotal + depositAmount)}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
            <X weight="bold" className="w-4 h-4 text-white/70" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-6">
          {loadingProfile ? (
            <div className="flex justify-center py-12">
              <div className="w-6 h-6 border-2 border-[#C0392B] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <StepBar step={step} />

              {/* ── STEP 1: Personal Info ── */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-full bg-[#C0392B]/10 flex items-center justify-center">
                      <User weight="fill" className="w-4 h-4 text-[#C0392B]" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#1A202C] text-sm">Personal Details</p>
                      <p className="text-xs text-[#4A5568]">Confirm your name and contact number</p>
                    </div>
                  </div>

                  <InputField
                    label="Full Name"
                    icon={<User weight="fill" className="w-4 h-4" />}
                    value={fullName}
                    onChange={setFullName}
                    placeholder="e.g. John Smith"
                  />
                  <InputField
                    label="Email Address"
                    icon={<User weight="fill" className="w-4 h-4" />}
                    value={profile?.email ?? ""}
                    readOnly
                  />
                  <InputField
                    label="Phone Number"
                    icon={<Phone weight="fill" className="w-4 h-4" />}
                    value={phone}
                    onChange={setPhone}
                    placeholder="+1 (555) 000-0000"
                  />

                  {error && <ErrorBanner message={error} />}

                  <div className="flex gap-3 pt-2">
                    <button onClick={onClose} className="flex-1 py-2.5 border border-[#E2E8F0] rounded-lg text-sm font-medium text-[#4A5568] hover:bg-[#F4F6F9] transition-colors">
                      Cancel
                    </button>
                    <button
                      onClick={handleNextStep1}
                      disabled={saving}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#C0392B] hover:bg-[#a93226] text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                    >
                      {saving ? <SpinIcon /> : null}
                      Next
                      <ArrowRight weight="bold" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 2: Documents ── */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-full bg-[#C0392B]/10 flex items-center justify-center">
                      <IdentificationCard weight="fill" className="w-4 h-4 text-[#C0392B]" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#1A202C] text-sm">Driver&apos;s License</p>
                      <p className="text-xs text-[#4A5568]">Required to complete your rental</p>
                    </div>
                  </div>

                  <InputField
                    label="License Number"
                    icon={<IdentificationCard weight="fill" className="w-4 h-4" />}
                    value={licenseNumber}
                    onChange={setLicenseNumber}
                    placeholder="e.g. D1234567"
                  />
                  <InputField
                    label="Expiry Date"
                    icon={<CalendarBlank weight="fill" className="w-4 h-4" />}
                    type="date"
                    value={licenseExpiry}
                    onChange={setLicenseExpiry}
                    min={new Date().toISOString().split("T")[0]}
                  />

                  {/* Photo upload */}
                  <div>
                    <label className="block text-xs font-semibold text-[#4A5568] mb-1.5 tracking-wide uppercase">
                      License Photo
                      <span className="ml-1 text-[#A0AEC0] font-normal normal-case">(optional but speeds up verification)</span>
                    </label>
                    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileChange} />

                    {licensePreview ? (
                      <div className="relative rounded-xl overflow-hidden border-2 border-[#C0392B]/30 bg-[#F4F6F9] h-32">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={licensePreview} alt="License preview" className="w-full h-full object-cover" />
                        <button
                          onClick={() => { setLicenseFile(null); setLicensePreview(null); }}
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
                        >
                          <X weight="bold" className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => fileRef.current?.click()}
                        className="w-full border-2 border-dashed border-[#E2E8F0] hover:border-[#C0392B]/40 rounded-xl py-6 flex flex-col items-center gap-2 text-[#A0AEC0] hover:text-[#C0392B] transition-colors bg-[#F4F6F9] hover:bg-[#C0392B]/5"
                      >
                        <CloudArrowUp weight="fill" className="w-8 h-8" />
                        <span className="text-xs font-medium">Click to upload license photo</span>
                        <span className="text-[10px]">JPEG, PNG, WebP</span>
                      </button>
                    )}
                  </div>

                  {error && <ErrorBanner message={error} />}

                  <div className="flex gap-3 pt-2">
                    <button onClick={() => { setStep(1); setError(""); }}
                      className="flex items-center gap-1.5 px-4 py-2.5 border border-[#E2E8F0] rounded-lg text-sm font-medium text-[#4A5568] hover:bg-[#F4F6F9] transition-colors">
                      <ArrowLeft weight="bold" className="w-4 h-4" /> Back
                    </button>
                    <button
                      onClick={handleNextStep2}
                      disabled={saving || uploadingPhoto}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#C0392B] hover:bg-[#a93226] text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                    >
                      {(saving || uploadingPhoto) ? <SpinIcon /> : null}
                      {uploadingPhoto ? "Uploading..." : "Next"}
                      {!saving && !uploadingPhoto && <ArrowRight weight="bold" className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {/* ── STEP 3: Confirm ── */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-full bg-[#C0392B]/10 flex items-center justify-center">
                      <CarIcon weight="fill" className="w-4 h-4 text-[#C0392B]" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#1A202C] text-sm">Booking Summary</p>
                      <p className="text-xs text-[#4A5568]">Review your details and confirm</p>
                    </div>
                  </div>

                  {/* Car info */}
                  <div className="bg-[#F4F6F9] rounded-xl p-4 border border-[#E2E8F0]">
                    <p className="font-bold text-[#1A202C] text-sm">{car.name}</p>
                    <p className="text-xs text-[#4A5568] mt-0.5">{car.year} &middot; {car.brand}</p>
                  </div>

                  {/* Booking details */}
                  <div className="rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] overflow-hidden">
                    <SummaryRow label="Pickup" value={`${pickupDate} — ${pickupLocation}`} />
                    <SummaryRow label="Return" value={`${returnDate} — ${returnLocation || pickupLocation}`} />
                    <SummaryRow label="Driver" value={fullName} />
                    <SummaryRow label="Phone" value={phone} />
                    <SummaryRow label="License" value={licenseNumber} />
                  </div>

                  {/* Pricing */}
                  <div className="rounded-xl border border-[#E2E8F0] overflow-hidden">
                    <div className="px-4 py-2.5 bg-[#F4F6F9] border-b border-[#E2E8F0]">
                      <span className="text-xs font-semibold text-[#4A5568] uppercase tracking-wide">Pricing</span>
                    </div>
                    <div className="px-4 py-3 space-y-2">
                      <div className="flex justify-between text-sm text-[#4A5568]">
                        <span>{formatPrice(car.daily_rate)} &times; {days} day{days !== 1 ? "s" : ""}</span>
                        <span className="font-medium text-[#1A202C]">{formatPrice(car.daily_rate * days)}</span>
                      </div>
                      {selectedAddOnItems.map(a => (
                        <div key={a.id} className="flex justify-between text-sm text-[#4A5568]">
                          <span>{a.label}</span>
                          <span className="font-medium text-[#1A202C]">+{formatPrice(a.price * days)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between text-sm text-[#4A5568]">
                        <span>Deposit (refundable)</span>
                        <span className="font-medium text-[#1A202C]">{formatPrice(depositAmount)}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-[#E2E8F0] font-bold text-[#1A202C]">
                        <span>Total Due Now</span>
                        <span className="text-base">{formatPrice(grandTotal + depositAmount)}</span>
                      </div>
                    </div>
                  </div>

                  {error && <ErrorBanner message={error} />}

                  <div className="flex gap-3 pt-2">
                    <button onClick={() => { setStep(2); setError(""); bookMutation.reset(); }}
                      className="flex items-center gap-1.5 px-4 py-2.5 border border-[#E2E8F0] rounded-lg text-sm font-medium text-[#4A5568] hover:bg-[#F4F6F9] transition-colors">
                      <ArrowLeft weight="bold" className="w-4 h-4" /> Back
                    </button>
                    <button
                      onClick={() => bookMutation.mutate()}
                      disabled={bookMutation.isPending}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-[#C0392B] hover:bg-[#a93226] text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50"
                    >
                      {bookMutation.isPending ? <SpinIcon /> : <CheckCircle weight="fill" className="w-4 h-4" />}
                      {bookMutation.isPending ? "Confirming..." : "Confirm Booking"}
                    </button>
                  </div>

                  <p className="text-center text-xs text-[#4A5568]">Free cancellation up to 24h before pickup.</p>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 px-4 py-2.5 text-sm">
      <span className="text-[#4A5568] shrink-0">{label}</span>
      <span className="font-medium text-[#1A202C] text-right truncate">{value || "—"}</span>
    </div>
  );
}

function SpinIcon() {
  return <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin shrink-0" />;
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
      <WarningCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
      {message}
    </div>
  );
}

// ─── BookingPanel ──────────────────────────────────────────────────────────────

export function BookingPanel({ car }: { car: Car }) {
  const router  = useRouter();
  const [isAuth, setIsAuth] = useState(false);
  const today   = new Date().toISOString().split("T")[0];

  useEffect(() => {
    setIsAuth(auth.isAuthenticated());
  }, []);

  const [pickupLocation, setPickupLocation] = useState("");
  const [returnLocation, setReturnLocation] = useState("");
  const [pickupDate, setPickupDate]         = useState("");
  const [returnDate, setReturnDate]         = useState("");
  const [addOnsOpen, setAddOnsOpen]         = useState(true);
  const [selected, setSelected]             = useState<Set<string>>(new Set());
  const [fieldError, setFieldError]         = useState("");
  const [showModal, setShowModal]           = useState(false);
  const [successId, setSuccessId]           = useState<string | null>(null);

  const ADD_ONS: AddOn[] = [
    { id: "gps",        label: "GPS Navigator",  description: "Turn-by-turn navigation",  price: 5,  icon: <NavigationArrow weight="fill" className="w-4 h-4 text-[#C0392B]" /> },
    { id: "child-seat", label: "Child Seat",      description: "Certified safety seat",     price: 8,  icon: <Baby             weight="fill" className="w-4 h-4 text-[#C0392B]" /> },
    { id: "insurance",  label: "Full Insurance",  description: "Zero excess coverage",      price: 15, icon: <Umbrella         weight="fill" className="w-4 h-4 text-[#C0392B]" /> },
  ];

  const toggle = (id: string) => setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const days           = useMemo(() => daysBetween(pickupDate, returnDate), [pickupDate, returnDate]);
  const addOnsPerDay   = useMemo(() => ADD_ONS.filter(a => selected.has(a.id)).reduce((s, a) => s + a.price, 0), [selected]);
  const rentalTotal    = car.daily_rate * days;
  const addOnsSubtotal = addOnsPerDay * days;
  const grandTotal     = rentalTotal + addOnsSubtotal;

  function handleBook() {
    setFieldError("");
    if (!pickupLocation) return setFieldError("Enter a pickup location.");
    if (!pickupDate)     return setFieldError("Select a pickup date.");
    if (!returnDate)     return setFieldError("Select a return date.");
    if (days < 1)        return setFieldError("Return date must be after pickup date.");
    setShowModal(true);
  }

  /* ── Success screen ── */
  if (successId) {
    return (
      <div id="booking" className="bg-white rounded-xl shadow-lg border border-[#E2E8F0] p-8 text-center">
        <div className="w-14 h-14 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle weight="fill" className="w-7 h-7 text-green-500" />
        </div>
        <h3 className="font-display text-xl font-bold text-[#1A202C] mb-2">Booking Requested!</h3>
        <p className="text-[#4A5568] text-sm mb-1">Reference: <span className="font-mono font-bold text-[#C0392B]">#{successId}</span></p>
        <p className="text-xs text-[#4A5568] mb-6">Our team will confirm your booking shortly. Check your email for updates.</p>
        <div className="flex gap-3">
          <button onClick={() => setSuccessId(null)}
            className="flex-1 py-2.5 border border-[#E2E8F0] rounded-lg text-sm font-medium text-[#4A5568] hover:bg-[#F4F6F9] transition-colors">
            Book Again
          </button>
          <button onClick={() => router.push("/fleet")}
            className="flex-1 py-2.5 bg-[#C0392B] text-white rounded-lg text-sm font-medium hover:bg-[#a93226] transition-colors">
            Browse Fleet
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div id="booking" className="bg-white rounded-xl shadow-lg border border-[#E2E8F0] overflow-hidden">
        {/* Price header */}
        <div className="bg-gradient-to-br from-[#1A1A2E] to-[#16213E] p-6">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-white">{formatPrice(car.daily_rate)}</span>
            <span className="text-white/60 text-sm">/day</span>
          </div>
          <p className="text-white/40 text-xs mt-1">+{formatPrice(car.deposit_amount)} refundable deposit</p>
          <div className="flex gap-4 mt-4 pt-4 border-t border-white/10">
            {[
              { label: "Rating", value: car.rating?.toFixed(1) ?? "N/A" },
              { label: "Status", value: car.status },
              { label: "Seats",  value: String(car.seats) },
            ].map((s, i) => (
              <div key={s.label} className={cn("text-center", i > 0 && "flex gap-4 items-center")}>
                {i > 0 && <div className="w-px h-8 bg-white/10" />}
                <div>
                  <div className="text-white font-semibold text-sm capitalize">{s.value}</div>
                  <div className="text-white/40 text-xs">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Auth warning */}
        {!isAuth && (
          <div className="mx-4 mt-4 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 flex items-center gap-3">
            <SignIn className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-amber-700">Sign in to book</p>
              <p className="text-[11px] text-amber-600">You need an account to complete a booking</p>
            </div>
            <button onClick={() => router.push("/login")}
              className="text-xs bg-amber-600 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-amber-700 transition-colors whitespace-nowrap">
              Sign In
            </button>
          </div>
        )}

        <div className="p-6 space-y-4">
          <InputField label="Pickup Location" icon={<MapPin weight="fill" className="w-4 h-4" />}
            value={pickupLocation} onChange={setPickupLocation} placeholder="e.g. Dubai International Airport" />
          <InputField label="Return Location" icon={<MapPin weight="fill" className="w-4 h-4" />}
            value={returnLocation} onChange={setReturnLocation} placeholder="Same as pickup or different" />

          <div className="grid grid-cols-2 gap-3">
            <InputField label="Pickup Date" icon={<CalendarBlank weight="fill" className="w-4 h-4" />}
              type="date" value={pickupDate} min={today}
              onChange={v => { setPickupDate(v); if (returnDate && returnDate <= v) setReturnDate(""); }} />
            <InputField label="Return Date" icon={<CalendarBlank weight="fill" className="w-4 h-4" />}
              type="date" value={returnDate} min={pickupDate || today} onChange={setReturnDate} />
          </div>

          <AnimatePresence>
            {days > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="flex items-center justify-between bg-[#C0392B]/5 border border-[#C0392B]/20 rounded-lg px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle weight="fill" className="w-4 h-4 text-[#C0392B]" />
                    <span className="text-sm font-medium text-[#1A202C]">{days} day{days !== 1 ? "s" : ""} rental</span>
                  </div>
                  <span className="text-sm font-semibold text-[#C0392B]">{formatPrice(rentalTotal)}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="border-t border-[#E2E8F0]" />

          {/* Add-ons */}
          <div>
            <button onClick={() => setAddOnsOpen(!addOnsOpen)}
              className="w-full flex items-center justify-between text-sm font-semibold text-[#1A202C] hover:text-[#C0392B] transition-colors">
              <span>Add-ons</span>
              <CaretDown className={cn("w-4 h-4 text-[#4A5568] transition-transform duration-200", addOnsOpen && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {addOnsOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                  <div className="mt-3 space-y-2">
                    {ADD_ONS.map(addon => {
                      const sel = selected.has(addon.id);
                      return (
                        <button key={addon.id} onClick={() => toggle(addon.id)}
                          className={cn("w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all",
                            sel ? "border-[#C0392B] bg-[#C0392B]/5" : "border-[#E2E8F0] hover:border-[#C0392B]/40 hover:bg-[#F4F6F9]")}>
                          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", sel ? "bg-[#C0392B]/15" : "bg-[#F4F6F9]")}>
                            {addon.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-[#1A202C]">{addon.label}</div>
                            <div className="text-xs text-[#4A5568]">{addon.description}</div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-semibold text-[#4A5568]">+{formatPrice(addon.price)}/day</span>
                            <div className={cn("w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all", sel ? "bg-[#C0392B] border-[#C0392B]" : "border-[#CBD5E0]")}>
                              {sel ? <Minus weight="bold" className="w-2.5 h-2.5 text-white" /> : <Plus weight="bold" className="w-2.5 h-2.5 text-[#A0AEC0]" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="border-t border-[#E2E8F0]" />

          <AnimatePresence>
            {days > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
                <div className="flex justify-between text-sm text-[#4A5568]">
                  <span>{formatPrice(car.daily_rate)} &times; {days} day{days !== 1 ? "s" : ""}</span>
                  <span className="font-medium text-[#1A202C]">{formatPrice(rentalTotal)}</span>
                </div>
                {addOnsSubtotal > 0 && (
                  <div className="flex justify-between text-sm text-[#4A5568]">
                    <span>Add-ons ({days} day{days !== 1 ? "s" : ""})</span>
                    <span className="font-medium text-[#1A202C]">{formatPrice(addOnsSubtotal)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-[#4A5568]">
                  <span>Deposit (refundable)</span>
                  <span className="font-medium text-[#1A202C]">{formatPrice(car.deposit_amount)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                  <span className="font-bold text-[#1A202C]">Total</span>
                  <span className="font-bold text-lg text-[#1A202C]">{formatPrice(grandTotal + car.deposit_amount)}</span>
                </div>
                <p className="text-xs text-[#4A5568]">Deposit returned within 5 business days after return.</p>
              </motion.div>
            )}
          </AnimatePresence>

          {fieldError && (
            <div className="flex items-start gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              <WarningCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {fieldError}
            </div>
          )}

          <Button variant="primary" size="lg" className="w-full text-base font-bold mt-2"
            disabled={car.status !== "available"}
            onClick={isAuth ? handleBook : () => router.push("/login")}>
            {!isAuth ? "Sign In to Book" :
             car.status === "available" ? "Book Now" : "Currently Unavailable"}
          </Button>

          <p className="text-center text-xs text-[#4A5568]">Free cancellation up to 24h before pickup. No hidden fees.</p>

          <div className="flex justify-center gap-6 pt-2 border-t border-[#E2E8F0]">
            {[
              { Icon: ShieldCheck, label: "Insured" },
              { Icon: Clock,       label: "24/7 Support" },
              { Icon: Headset,     label: "Live Chat" },
            ].map(({ Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <Icon weight="fill" className="w-5 h-5 text-[#C0392B]" />
                <span className="text-xs text-[#4A5568]">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Verification Modal */}
      <AnimatePresence>
        {showModal && (
          <BookingVerificationModal
            car={car}
            pickupDate={pickupDate}
            returnDate={returnDate}
            pickupLocation={pickupLocation}
            returnLocation={returnLocation}
            selectedAddOns={selected}
            addOns={ADD_ONS}
            days={days}
            grandTotal={grandTotal}
            depositAmount={car.deposit_amount}
            onClose={() => setShowModal(false)}
            onSuccess={id => { setShowModal(false); setSuccessId(id); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
