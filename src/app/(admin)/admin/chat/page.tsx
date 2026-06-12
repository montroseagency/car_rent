"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { chat, auth, type ChatRoom, type Message } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  MagnifyingGlass, PaperPlaneRight, X,
  Car, CalendarBlank, ArrowSquareOut, Star, DotsThreeVertical,
  ChatCircleDots, CircleNotch,
} from "@phosphor-icons/react";

const AVATAR_COLORS = [
  "bg-purple-100 text-purple-700", "bg-amber-100 text-amber-700",
  "bg-pink-100 text-pink-700",     "bg-blue-100 text-blue-700",
  "bg-teal-100 text-teal-700",     "bg-indigo-100 text-indigo-700",
];

function roomInitials(name: string) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

function fmtTime(iso: string) {
  const d = new Date(iso);
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1)    return "just now";
  if (diffMin < 60)   return `${diffMin}m ago`;
  if (diffMin < 1440) return `${Math.floor(diffMin / 60)}h ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function msgTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

const QUICK_REPLIES = [
  "Let me check that for you",
  "Your booking is confirmed",
  "Is there anything else I can help with?",
  "We'll send you the invoice shortly",
];

export default function ChatPage() {
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [search, setSearch]             = useState("");
  const [message, setMessage]           = useState("");
  const [myUserId, setMyUserId]         = useState<string | null>(null);
  const bottomRef                       = useRef<HTMLDivElement>(null);
  const qc                              = useQueryClient();

  // Load the current admin's user ID so we can correctly identify "my" messages
  useEffect(() => {
    auth.me().then(u => setMyUserId(u.id)).catch(() => {});
  }, []);

  // ── Rooms list, polls every 5s ──────────────────────────────────────────────
  const { data: roomsData, isLoading: roomsLoading } = useQuery({
    queryKey: ["chat-rooms"],
    queryFn:  () => chat.rooms(),
    refetchInterval: 5_000,
    staleTime: 2_000,
  });

  const rooms: ChatRoom[] = roomsData?.results ?? [];
  const activeRoom = rooms.find(r => r.id === activeRoomId) ?? null;

  // Auto-select first room when loaded
  useEffect(() => {
    if (!activeRoomId && rooms.length > 0) setActiveRoomId(rooms[0].id);
  }, [rooms, activeRoomId]);

  // ── Messages, polls every 3s ────────────────────────────────────────────────
  const { data: messagesData, isLoading: msgsLoading } = useQuery({
    queryKey: ["chat-messages", activeRoomId],
    queryFn:  () => chat.messages(activeRoomId!, 1),
    enabled:  Boolean(activeRoomId),
    refetchInterval: 3_000,
    staleTime: 1_000,
  });

  // API returns newest-first; reverse for oldest-first display
  const messages: Message[] = messagesData?.results?.slice().reverse() ?? [];

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Mark room as read when admin opens it
  useEffect(() => {
    if (!activeRoomId) return;
    chat.markRead(activeRoomId).catch(() => {});
    qc.invalidateQueries({ queryKey: ["chat-rooms"] });
  }, [activeRoomId, qc]);

  // ── Send message ────────────────────────────────────────────────────────────
  const sendMutation = useMutation({
    mutationFn: (content: string) => chat.sendMessage(activeRoomId!, content),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chat-messages", activeRoomId] });
      qc.invalidateQueries({ queryKey: ["chat-rooms"] });
    },
  });

  function sendMessage() {
    if (!message.trim() || !activeRoomId || sendMutation.isPending) return;
    sendMutation.mutate(message.trim());
    setMessage("");
  }

  // ── Close chat room ─────────────────────────────────────────────────────────
  const closeMutation = useMutation({
    mutationFn: () => chat.sendMessage(activeRoomId!, "[Chat closed by support]"),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chat-rooms"] });
      qc.invalidateQueries({ queryKey: ["chat-messages", activeRoomId] });
    },
  });

  const filteredRooms = rooms.filter(r =>
    (r.user?.full_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (r.subject ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const totalUnread = rooms.reduce((a, r) => a + (r.unread_count ?? 0), 0);

  return (
    <div className="flex h-[calc(100vh-4rem-4rem)] -m-6 lg:-m-8">

      {/* ── LEFT: Inbox ──────────────────────────────────────────────────────── */}
      <div className="w-80 border-r border-gray-200 flex flex-col bg-white flex-shrink-0">
        <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display font-bold text-gray-900">Live Chat</h2>
            {totalUnread > 0 && (
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#d4a234] text-white text-[10px] font-bold">
                {totalUnread > 99 ? "99+" : totalUnread}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-[10px] text-gray-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
            Live
          </div>
        </div>

        <div className="px-4 py-3 border-b border-gray-100">
          <div className="relative">
            <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-8 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {roomsLoading && (
            <div className="p-4 space-y-3">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-2/3 bg-gray-100 rounded" />
                    <div className="h-3 w-full bg-gray-100 rounded" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {filteredRooms.map((r, idx) => {
            const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];
            const name    = r.user?.full_name ?? "Unknown";
            const ini     = roomInitials(name);
            const isActive = activeRoomId === r.id;

            return (
              <button key={r.id} onClick={() => setActiveRoomId(r.id)}
                className={cn(
                  "w-full text-left px-4 py-3.5 flex items-start gap-3 border-b border-gray-50 last:border-0 transition-all",
                  isActive
                    ? "bg-amber-50 border-l-2 border-l-[#d4a234]"
                    : "hover:bg-gray-50"
                )}>
                <div className="relative flex-shrink-0">
                  <div className={`w-10 h-10 rounded-full ${avatarColor} flex items-center justify-center text-xs font-bold`}>
                    {ini}
                  </div>
                  {r.status === "open" && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <p className="font-semibold text-gray-900 text-sm truncate">{name}</p>
                    <span className="text-[10px] text-gray-400 flex-shrink-0 ml-2">
                      {r.updated_at ? fmtTime(r.updated_at) : ""}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-0.5 truncate">{r.subject || "No subject"}</p>
                  <p className="text-xs text-gray-400 truncate">{r.last_message?.content ?? "No messages yet"}</p>
                </div>
                {r.unread_count > 0 && (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#d4a234] text-white text-[10px] font-bold flex-shrink-0 mt-1">
                    {r.unread_count}
                  </span>
                )}
              </button>
            );
          })}

          {!roomsLoading && filteredRooms.length === 0 && (
            <div className="py-16 text-center flex flex-col items-center gap-3">
              <ChatCircleDots size={32} className="text-gray-200" weight="light" />
              <p className="text-gray-400 text-sm">No conversations yet</p>
              <p className="text-gray-300 text-xs">Customer messages will appear here</p>
            </div>
          )}
        </div>
      </div>

      {/* ── CENTER: Chat Window ───────────────────────────────────────────────── */}
      {activeRoom ? (
        <div className="flex-1 flex flex-col bg-gray-50 min-w-0">
          {/* Chat header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between flex-shrink-0 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="relative">
                {(() => {
                  const name  = activeRoom.user?.full_name ?? "Unknown";
                  const color = AVATAR_COLORS[rooms.indexOf(activeRoom) % AVATAR_COLORS.length];
                  return (
                    <>
                      <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center text-sm font-bold`}>
                        {roomInitials(name)}
                      </div>
                      {activeRoom.status === "open" && (
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                      )}
                    </>
                  );
                })()}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{activeRoom.user?.full_name ?? "Unknown"}</p>
                <p className="text-xs text-gray-400">{activeRoom.user?.email ?? activeRoom.subject ?? "No subject"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => closeMutation.mutate()}
                disabled={closeMutation.isPending}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-500 hover:border-red-300 hover:text-red-500 hover:bg-red-50 transition-all disabled:opacity-40">
                <X size={13} /> Close Chat
              </button>
              <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                <DotsThreeVertical size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {msgsLoading && (
              <div className="flex items-center justify-center h-full">
                <CircleNotch size={24} className="text-gray-300 animate-spin" />
              </div>
            )}
            {!msgsLoading && messages.length === 0 && (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-400 text-sm">No messages yet. Start the conversation.</p>
              </div>
            )}
            {messages.map(msg => {
              // Use sender ID comparison when available; fall back to role check
              const isMe = myUserId
                ? msg.sender?.id === myUserId
                : (msg.sender?.role !== "customer");
              const roomIdx = rooms.indexOf(activeRoom);
              const color = AVATAR_COLORS[roomIdx % AVATAR_COLORS.length];
              const customerName = activeRoom.user?.full_name ?? "?";

              return (
                <div key={msg.id} className={cn("flex items-end gap-2.5 max-w-[75%]", isMe && "ml-auto flex-row-reverse")}>
                  {!isMe && (
                    <div className={`w-7 h-7 rounded-full ${color} flex items-center justify-center text-xs font-bold flex-shrink-0`}>
                      {roomInitials(customerName)[0]}
                    </div>
                  )}
                  {isMe && (
                    <div className="w-7 h-7 rounded-full bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-700 text-xs font-bold flex-shrink-0">
                      AD
                    </div>
                  )}
                  <div>
                    {!isMe && (
                      <p className="text-[10px] text-gray-400 mb-1 ml-1">{msg.sender?.full_name ?? customerName}</p>
                    )}
                    <div className={cn(
                      "px-4 py-2.5 text-sm leading-relaxed rounded-2xl",
                      isMe
                        ? "bg-[#d4a234] text-white rounded-br-sm"
                        : "bg-white border border-gray-200 text-gray-800 rounded-bl-sm shadow-sm"
                    )}>
                      {msg.content}
                    </div>
                    <p className={cn("text-[10px] text-gray-400 mt-1", isMe && "text-right")}>
                      {msgTime(msg.created_at)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Quick replies */}
          <div className="px-4 pt-3 pb-0 bg-white border-t border-gray-100 flex gap-2 overflow-x-auto">
            {QUICK_REPLIES.map(reply => (
              <button key={reply} onClick={() => setMessage(reply)}
                className="flex-shrink-0 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-xs font-medium text-gray-500 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 transition-all">
                {reply}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="p-4 bg-white flex items-end gap-3">
            <div className="flex-1">
              <textarea value={message} onChange={e => setMessage(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Type a reply... (Enter to send)"
                rows={1}
                className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-amber-400 focus:border-amber-400 resize-none" />
            </div>
            <button onClick={sendMessage} disabled={!message.trim() || sendMutation.isPending}
              className="w-10 h-10 rounded-xl bg-[#d4a234] text-white flex items-center justify-center hover:bg-amber-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0">
              {sendMutation.isPending
                ? <CircleNotch size={18} className="animate-spin" />
                : <PaperPlaneRight size={18} weight="fill" />}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 gap-3">
          <ChatCircleDots size={40} className="text-gray-200" weight="light" />
          <p className="text-gray-400 text-sm">
            {roomsLoading ? "Loading conversations..." : "Select a conversation to start replying"}
          </p>
        </div>
      )}

      {/* ── RIGHT: Customer Context ───────────────────────────────────────────── */}
      {activeRoom && (
        <div className="w-72 border-l border-gray-200 p-6 bg-white flex-shrink-0 overflow-y-auto">
          <h3 className="font-display font-bold text-gray-900 mb-4">Customer</h3>

          {(() => {
            const roomIdx = rooms.indexOf(activeRoom);
            const color   = AVATAR_COLORS[roomIdx % AVATAR_COLORS.length];
            const name    = activeRoom.user?.full_name ?? "Unknown";
            const ini     = roomInitials(name);

            return (
              <>
                <div className="flex flex-col items-center text-center mb-6">
                  <div className={`w-16 h-16 rounded-full ${color} flex items-center justify-center text-xl font-bold mb-3`}>
                    {ini}
                  </div>
                  <p className="font-semibold text-gray-900">{name}</p>
                  <p className="text-xs text-gray-400 mt-0.5 break-all">{activeRoom.user?.email ?? ""}</p>
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap justify-center">
                    {activeRoom.user?.loyalty_points !== undefined && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        <Star size={9} weight="fill" /> {activeRoom.user.loyalty_points} pts
                      </span>
                    )}
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold",
                      activeRoom.status === "open"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-gray-100 text-gray-500 border border-gray-200"
                    )}>
                      {activeRoom.status === "open" ? "Online" : "Closed"}
                    </span>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Car size={14} className="text-gray-400" />
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Subject</span>
                  </div>
                  <p className="text-sm text-gray-700">{activeRoom.subject || "Customer Support"}</p>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-2">
                    <CalendarBlank size={12} />
                    {activeRoom.updated_at ? fmtTime(activeRoom.updated_at) : ""}
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Status</span>
                    <span className={cn("font-semibold text-xs capitalize", activeRoom.status === "open" ? "text-emerald-600" : "text-gray-400")}>
                      {activeRoom.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Messages</span>
                    <span className="font-mono font-semibold text-gray-900">{messages.length}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Unread</span>
                    <span className={cn("font-mono font-semibold", (activeRoom.unread_count ?? 0) > 0 ? "text-amber-600" : "text-gray-900")}>
                      {activeRoom.unread_count ?? 0}
                    </span>
                  </div>
                </div>

                <a href={`/admin/customers`}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-500 hover:border-amber-300 hover:text-amber-600 hover:bg-amber-50 transition-all">
                  <ArrowSquareOut size={14} /> View Full Profile
                </a>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
