"use client";

import { useState, useEffect, useRef } from "react";
import { chat, auth, type Message } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  ChatCircle, X, PaperPlaneTilt, CircleNotch,
  ChatTeardropDots, Eye, EyeSlash, ShieldWarning, SignOut,
} from "@phosphor-icons/react";

const ROOM_KEY = "velox_chat_room_id";

export function ChatWidget() {
  const [open, setOpen]             = useState(false);
  const [messages, setMessages]     = useState<Message[]>([]);
  const [input, setInput]           = useState("");
  const [roomId, setRoomId]         = useState<string | null>(null);
  const [loading, setLoading]       = useState(false);
  const [sending, setSending]       = useState(false);
  const [error, setError]           = useState("");
  const [unread, setUnread]         = useState(0);
  const [myUserId, setMyUserId]     = useState<string | null>(null);
  const [isAuth, setIsAuth]         = useState(false);
  const [isStaff, setIsStaff]       = useState(false);

  // Auth form state
  const [authMode, setAuthMode]     = useState<"signin" | "signup">("signin");
  const [authName, setAuthName]     = useState("");
  const [authEmail, setAuthEmail]   = useState("");
  const [authPass, setAuthPass]     = useState("");
  const [showPass, setShowPass]     = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError]   = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);
  const pollRef   = useRef<ReturnType<typeof setInterval> | null>(null);

  // Defer localStorage check to avoid SSR mismatch
  useEffect(() => {
    setIsAuth(auth.isAuthenticated());
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Poll messages when open + authenticated + have a room
  useEffect(() => {
    if (!open || !isAuth || !roomId) return;
    const poll = () => {
      chat.messages(roomId).then(res => setMessages(res.results ?? [])).catch(() => {});
    };
    poll();
    pollRef.current = setInterval(poll, 3000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [open, isAuth, roomId]);

  // Track unread count when closed
  useEffect(() => {
    if (open) { setUnread(0); return; }
    if (messages.length > 0) {
      const fromOther = messages.filter(m =>
        myUserId ? m.sender?.id !== myUserId : m.sender?.role !== "customer"
      );
      if (fromOther.length > 0) setUnread(fromOther.length);
    }
  }, [messages, open, myUserId]);

  async function loadChat() {
    setLoading(true);
    setError("");
    try {
      const me = await auth.me();
      setMyUserId(me.id);
      // Staff accounts cannot use the customer chat widget
      if (me.role !== "customer") {
        setIsStaff(true);
        setLoading(false);
        return;
      }
      const savedId = localStorage.getItem(ROOM_KEY);
      if (savedId) {
        const msgs = await chat.messages(savedId);
        setMessages(msgs.results ?? []);
        setRoomId(savedId);
      } else {
        const rooms = await chat.rooms();
        if (rooms.results?.length > 0) {
          const room = rooms.results[0];
          localStorage.setItem(ROOM_KEY, room.id);
          setRoomId(room.id);
          const msgs = await chat.messages(room.id);
          setMessages(msgs.results ?? []);
        } else {
          const room = await chat.createRoom("Customer Support");
          localStorage.setItem(ROOM_KEY, room.id);
          setRoomId(room.id);
          setMessages([]);
        }
      }
    } catch {
      setError("Could not load chat. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function openChat() {
    setOpen(true);
    if (auth.isAuthenticated()) {
      await loadChat();
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      if (authMode === "signin") {
        await auth.login(authEmail, authPass);
      } else {
        await auth.register({
          full_name: authName,
          email: authEmail,
          password: authPass,
          password2: authPass,
        });
      }
      setIsAuth(true);
      await loadChat();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Authentication failed. Check your credentials.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function send() {
    if (!input.trim() || !roomId || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);
    try {
      const msg = await chat.sendMessage(roomId, text);
      setMessages(prev => [...prev, msg]);
    } catch {
      setInput(text);
      setError("Failed to send message.");
    } finally {
      setSending(false);
    }
  }

  function close() {
    setOpen(false);
    setError("");
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat panel */}
      {open && (
        <div
          className="w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col"
          style={{ height: "460px" }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#1A1A2E] to-[#16213E] px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#d4a234]/20 border border-[#d4a234]/30 flex items-center justify-center">
                <ChatTeardropDots size={15} className="text-[#d4a234]" weight="fill" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">VELOX Support</p>
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <p className="text-white/50 text-[10px]">Online</p>
                </div>
              </div>
            </div>
            <button
              onClick={close}
              className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <X size={14} className="text-white/60" />
            </button>
          </div>

          {isStaff ? (
            /* ── Staff mode notice ────────────────────────────────────────── */
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                <ShieldWarning size={22} className="text-amber-500" weight="fill" />
              </div>
              <p className="font-semibold text-gray-900 text-sm">You&apos;re browsing as staff</p>
              <p className="text-xs text-gray-400 leading-relaxed">
                Customer chat is not available while signed in as admin.
                Sign out to chat as a customer.
              </p>
              <button
                onClick={async () => {
                  await auth.logout();
                  setIsAuth(false);
                  setIsStaff(false);
                  setMyUserId(null);
                  localStorage.removeItem(ROOM_KEY);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
              >
                <SignOut size={14} /> Sign out
              </button>
            </div>
          ) : !isAuth ? (
            /* ── Inline Auth Form ─────────────────────────────────────────── */
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {/* Mode tabs */}
              <div className="flex rounded-xl bg-gray-100 p-1 mb-4">
                {(["signin", "signup"] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => { setAuthMode(mode); setAuthError(""); }}
                    className={cn(
                      "flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all",
                      authMode === mode
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    )}
                  >
                    {mode === "signin" ? "Sign In" : "Sign Up"}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAuth} className="space-y-3">
                {authMode === "signup" && (
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Username</label>
                    <input
                      required
                      type="text"
                      placeholder="Your name"
                      value={authName}
                      onChange={e => setAuthName(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Email</label>
                  <input
                    required
                    type="email"
                    placeholder="you@example.com"
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">
                    Password{authMode === "signup" && <span className="text-gray-400 font-normal ml-1">(min. 8 chars)</span>}
                  </label>
                  <div className="relative">
                    <input
                      required
                      minLength={authMode === "signup" ? 8 : undefined}
                      type={showPass ? "text" : "password"}
                      placeholder="••••••••"
                      value={authPass}
                      onChange={e => setAuthPass(e.target.value)}
                      className="w-full px-3 py-2 pr-9 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400/40 focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(s => !s)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPass
                        ? <EyeSlash size={14} />
                        : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {authError && (
                  <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 bg-[#d4a234] hover:bg-[#b8891e] text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {authLoading && <CircleNotch size={14} className="animate-spin" />}
                  {authMode === "signin" ? "Sign In & Chat" : "Create Account & Chat"}
                </button>
              </form>

              <p className="text-center text-[10px] text-gray-400 mt-3">
                {authMode === "signin"
                  ? "No account? "
                  : "Already have one? "}
                <button
                  onClick={() => { setAuthMode(authMode === "signin" ? "signup" : "signin"); setAuthError(""); }}
                  className="text-amber-600 font-medium hover:underline"
                >
                  {authMode === "signin" ? "Sign up" : "Sign in"}
                </button>
              </p>
            </div>
          ) : loading ? (
            <div className="flex-1 flex items-center justify-center">
              <CircleNotch size={24} className="text-gray-300 animate-spin" />
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 bg-gray-50/50">
                {messages.length === 0 && !error && (
                  <div className="flex flex-col items-center justify-center h-full text-center py-6">
                    <ChatTeardropDots size={28} className="text-gray-300 mb-2" weight="light" />
                    <p className="text-xs text-gray-400 font-medium">No messages yet</p>
                    <p className="text-[10px] text-gray-300 mt-0.5">Send a message to get started</p>
                  </div>
                )}
                {messages.map(msg => {
                  const isMe = myUserId
                    ? msg.sender?.id === myUserId
                    : msg.sender?.role === "customer";
                  return (
                    <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                      <div className={cn(
                        "max-w-[75%] px-3 py-2 rounded-2xl text-sm leading-relaxed",
                        isMe
                          ? "bg-[#d4a234] text-white rounded-br-sm"
                          : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm"
                      )}>
                        {!isMe && (
                          <p className="text-[9px] font-semibold text-gray-400 mb-0.5 uppercase tracking-wide">
                            {msg.sender?.full_name ?? "Support"}
                          </p>
                        )}
                        <p>{msg.content}</p>
                        <p className={cn("text-[9px] mt-0.5", isMe ? "text-white/60" : "text-gray-400")}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {error && (
                  <p className="text-xs text-red-500 text-center bg-red-50 rounded-lg px-3 py-1.5">{error}</p>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div className="flex-shrink-0 border-t border-gray-100 p-3 flex gap-2 items-center bg-white">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send())}
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400"
                />
                <button
                  onClick={send}
                  disabled={!input.trim() || sending}
                  className="w-8 h-8 rounded-xl bg-[#d4a234] text-white flex items-center justify-center hover:bg-[#b8891e] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                >
                  {sending
                    ? <CircleNotch size={14} className="animate-spin" />
                    : <PaperPlaneTilt size={14} weight="fill" />}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Trigger button */}
      <button
        onClick={open ? close : openChat}
        className={cn(
          "w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 relative",
          open
            ? "bg-gray-700 hover:bg-gray-800"
            : "bg-[#d4a234] hover:bg-[#b8891e] hover:scale-110"
        )}
      >
        {open
          ? <X size={20} className="text-white" />
          : <ChatCircle size={24} className="text-white" weight="fill" />}
        {!open && unread > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
    </div>
  );
}
