"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  User,
  Mail,
  MessageSquare,
  Send,
  MessageCircle,
  ImagePlus,
  CircleUserRound,
  Pin,
  X,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import {
  INITIAL_COMMENTS,
  PROFILE_DATA,
  SOCIAL_LINKS,
  type GuestbookComment,
  type SocialLinkItem,
} from "@/data/portfolioData";
import {
  isSupabaseConfigured,
  fetchCommentsFromSupabase,
  uploadCommentAvatarToSupabase,
  createCommentInSupabase,
  submitContactMessageToSupabase,
} from "@/lib/supabase";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatCommentDate(isoDate: string, nowMs: number | null): string {
  if (nowMs === null) {
    return isoDate.slice(0, 10);
  }
  const diffMs = nowMs - new Date(isoDate).getTime();
  const diffSec = Math.max(0, Math.floor(diffMs / 1000));
  if (diffSec < 60) return "Baru saja";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function renderSocialIcon(social: SocialLinkItem) {
  if (social.darkBox) {
    return (
      <div className="relative flex-shrink-0 flex items-center justify-center w-10 h-10 bg-zinc-900 rounded-lg p-1.5 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={social.iconUrl}
          alt={social.title}
          className={social.iconClass}
        />
      </div>
    );
  }

  return (
    <div className="relative flex-shrink-0 flex items-center justify-center w-10 h-10 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={social.iconUrl}
        alt={social.title}
        className={social.iconClass}
      />
    </div>
  );
}

export default function ContactAndGuestbook() {
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState<
    "idle" | "submitting" | "success"
  >("idle");

  const [comments, setComments] =
    useState<GuestbookComment[]>(INITIAL_COMMENTS);
  const [guestName, setGuestName] = useState("");
  const [guestContent, setGuestContent] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let mounted = true;
    fetchCommentsFromSupabase().then((remoteComments) => {
      if (mounted && remoteComments && remoteComments.length > 0) {
        setComments(remoteComments);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      return;
    }

    setContactStatus("submitting");

    if (isSupabaseConfigured) {
      await submitContactMessageToSupabase({
        name: contactName.trim(),
        email: contactEmail.trim(),
        message: contactMessage.trim(),
      });
    } else {
      await new Promise((resolve) => setTimeout(resolve, 450));
    }

    setContactStatus("success");
    setContactName("");
    setContactEmail("");
    setContactMessage("");

    setTimeout(() => setContactStatus("idle"), 4000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("File harus berupa gambar (PNG, JPG, WebP).");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError("Max file size: 5MB.");
      return;
    }

    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const clearAvatar = () => {
    if (avatarPreview && avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(null);
    setAvatarPreview(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestContent.trim()) return;

    setIsPostingComment(true);
    setUploadError(null);

    try {
      let profileImageUrl: string | null = null;

      if (isSupabaseConfigured) {
        if (avatarFile) {
          profileImageUrl = await uploadCommentAvatarToSupabase(avatarFile);
        }
        const saved = await createCommentInSupabase({
          name: guestName.trim(),
          content: guestContent.trim(),
          profile_image_url: profileImageUrl,
        });
        if (saved) {
          setComments((prev) => [saved, ...prev]);
        }
      } else {
        if (avatarFile) {
          profileImageUrl = await new Promise<string | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve(typeof reader.result === "string" ? reader.result : null);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(avatarFile);
          });
        }

        const now = Date.now();
        setNowMs(now);

        const localComment: GuestbookComment = {
          id: `local-${now}`,
          name: guestName.trim(),
          content: guestContent.trim(),
          profile_image_url: profileImageUrl,
          created_at: new Date(now).toISOString(),
        };

        setComments((prev) => [localComment, ...prev]);
      }

      setGuestName("");
      setGuestContent("");
      clearAvatar();
    } finally {
      setIsPostingComment(false);
    }
  };

  return (
    <section
      id="Contact"
      className="scroll-mt-16 relative z-20 w-full bg-transparent pt-20 sm:pt-24 lg:pt-28 pb-16 px-5 sm:px-8 md:px-10 lg:px-[7%] xl:px-[10%] overflow-x-clip"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
        className="text-center mb-6 sm:mb-8"
      >
        <h2 className="section-label" style={{ color: "rgb(9, 9, 11)" }}>
          Hubungi Saya
        </h2>
      </motion.div>

      <div className="h-auto py-4 sm:py-6 flex items-center justify-center w-full">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,36fr)_minmax(0,64fr)] 2xl:grid-cols-[minmax(0,35fr)_minmax(0,65fr)] gap-5 sm:gap-6 md:gap-8">
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-5 sm:gap-6 md:gap-8 h-full min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="flex flex-col bg-white rounded-3xl p-5 py-7 sm:p-8 md:p-9 lg:p-10 soft-card-shadow"
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2
                    className="text-3xl font-bold mb-3 font-display"
                    style={{ color: "rgb(44, 103, 237)" }}
                  >
                    Hubungi
                  </h2>
                  <p className="text-zinc-600 text-sm sm:text-base leading-relaxed">
                    Ada yang mau didiskusikan? Langsung kirim pesan aja ya..!
                  </p>
                </div>
              </div>

              <form onSubmit={handleContactSubmit} className="space-y-5">
                <div className="relative group">
                  <User className="absolute left-4 top-4 w-5 h-5 text-zinc-500 group-focus-within:text-[#2c67ed] transition-colors pointer-events-none" />
                  <input
                    type="text"
                    name="name"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Nama Anda"
                    className="w-full p-4 pl-12 bg-zinc-100/80 rounded-xl border border-transparent placeholder-zinc-500 text-zinc-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2c67ed]/20 focus:border-[#2c67ed] transition-all"
                  />
                </div>

                <div className="relative group">
                  <Mail className="absolute left-4 top-4 w-5 h-5 text-zinc-500 group-focus-within:text-[#2c67ed] transition-colors pointer-events-none" />
                  <input
                    type="email"
                    name="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email Anda"
                    className="w-full p-4 pl-12 bg-zinc-100/80 rounded-xl border border-transparent placeholder-zinc-500 text-zinc-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2c67ed]/20 focus:border-[#2c67ed] transition-all"
                  />
                </div>

                <div className="relative group">
                  <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-zinc-500 group-focus-within:text-[#2c67ed] transition-colors pointer-events-none" />
                  <textarea
                    name="message"
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Pesan Anda"
                    className="w-full h-[8.5rem] resize-none p-4 pl-12 bg-zinc-100/80 rounded-xl border border-transparent placeholder-zinc-500 text-zinc-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2c67ed]/20 focus:border-[#2c67ed] transition-all"
                  />
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  disabled={contactStatus === "submitting"}
                  className="w-full text-white py-4 rounded-xl font-semibold bg-[#2c67ed] hover:bg-[#1d4ed8] disabled:opacity-60 shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer font-display"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {contactStatus === "submitting"
                      ? "Mengirim..."
                      : "Kirim Pesan"}
                  </span>
                </motion.button>

                <AnimatePresence>
                  {contactStatus === "success" && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="flex items-center gap-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Pesan berhasil dikirim! Terima kasih.</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="flex-1 flex flex-col bg-white rounded-3xl p-5 py-7 sm:p-8 md:p-9 lg:p-10 soft-card-shadow"
            >
              <div className="w-full h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-zinc-900 mb-2 font-display">
                    Find Me
                  </h3>

                  <div className="flex flex-col divide-y divide-zinc-200/80">
                    {SOCIAL_LINKS.map((social) => (
                      <motion.a
                        key={social.id}
                        whileHover={{ x: 4 }}
                        transition={{ type: "spring", stiffness: 360, damping: 24 }}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-4 py-3.5 px-1 transition-colors duration-200"
                      >
                        {renderSocialIcon(social)}
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-sm font-bold text-zinc-900 group-hover:text-[#2c67ed] transition-colors duration-200 leading-snug">
                            {social.title}
                          </span>
                          <span className="text-xs text-zinc-600 truncate group-hover:text-zinc-800 transition-colors duration-200">
                            {social.handle}
                          </span>
                        </div>
                        <ExternalLink className="flex-shrink-0 w-4 h-4 text-zinc-400 group-hover:text-[#2c67ed] transition-colors" />
                      </motion.a>
                    ))}
                  </div>
                </div>

                {/* Event Activity Image di bagian bawah Find Me (sesuai outerHTML referensi) */}
                <div className="mt-5 pt-1">
                  <div className="relative w-full rounded-2xl overflow-hidden border border-zinc-200/80 shadow-sm group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={PROFILE_DATA.eventActivityImageUrl}
                      alt="Event Activity"
                      loading="lazy"
                      className="w-full h-auto block transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="h-full min-w-0">
            <div className="flex flex-col gap-5 sm:gap-6 md:gap-8 h-full min-w-0">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.65, delay: 0.04, ease: EASE_OUT_EXPO }}
                className="flex flex-col bg-white rounded-3xl p-5 py-7 sm:p-8 md:p-9 lg:p-10 soft-card-shadow"
              >
                <div className="pb-6 border-b border-zinc-200 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-[#2c67ed]">
                      <MessageCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-zinc-900 font-display">
                        Tulis Komentar
                      </h3>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleCommentSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="guestbook-name"
                      className="block text-sm font-semibold text-zinc-800 mb-2"
                    >
                      Nama <span className="text-[#2c67ed]">*</span>
                    </label>
                    <input
                      id="guestbook-name"
                      type="text"
                      maxLength={30}
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Masukkan nama kamu"
                      className="w-full p-3.5 rounded-xl bg-zinc-100/80 border border-transparent placeholder-zinc-500 text-zinc-900 text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2c67ed]/20 focus:border-[#2c67ed] transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="guestbook-comment"
                      className="block text-sm font-semibold text-zinc-800 mb-2"
                    >
                      Komentar <span className="text-[#2c67ed]">*</span>
                    </label>
                    <textarea
                      id="guestbook-comment"
                      maxLength={200}
                      required
                      value={guestContent}
                      onChange={(e) => setGuestContent(e.target.value)}
                      placeholder="Tulis komentar kamu di sini..."
                      className="w-full p-4 rounded-xl bg-zinc-100/80 border border-transparent placeholder-zinc-500 text-zinc-900 text-sm min-h-[120px] resize-none focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#2c67ed]/20 focus:border-[#2c67ed] transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-zinc-800 mb-2">
                      Foto Profil{" "}
                      <span className="text-zinc-600 font-normal">
                        (opsional)
                      </span>
                    </label>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {avatarPreview ? (
                      <div className="flex items-center gap-4 p-3 rounded-xl bg-zinc-100/80 border border-zinc-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={avatarPreview}
                          alt="Preview foto profil"
                          className="w-11 h-11 rounded-full object-cover border border-zinc-200 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-zinc-800 truncate">
                            {avatarFile?.name}
                          </p>
                          <p className="text-xs text-zinc-500">
                            Foto profil siap dikirim
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={clearAvatar}
                          aria-label="Hapus foto profil"
                          className="p-2 rounded-lg text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full py-3.5 px-4 rounded-xl bg-zinc-100/80 text-zinc-800 hover:text-[#2c67ed] hover:bg-blue-50/60 border border-dashed border-zinc-300 hover:border-[#2c67ed]/60 transition-all flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
                        >
                          <ImagePlus className="w-4 h-4" />
                          <span>Choose Profile Photo</span>
                        </button>
                        <p className="text-center text-zinc-600 text-xs mt-2.5">
                          Max file size: 5MB
                        </p>
                      </div>
                    )}

                    {uploadError && (
                      <p className="text-xs text-red-600 mt-2 text-center font-medium">
                        {uploadError}
                      </p>
                    )}
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.985 }}
                    disabled={isPostingComment}
                    className="w-full h-12 bg-[#2c67ed] hover:bg-[#1d4ed8] disabled:opacity-60 rounded-xl font-semibold text-white transition-colors flex items-center justify-center gap-2 cursor-pointer font-display"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {isPostingComment ? "Mengirim..." : "Kirim Komentar"}
                    </span>
                  </motion.button>
                </form>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{ duration: 0.65, delay: 0.1, ease: EASE_OUT_EXPO }}
                className="flex-1 flex flex-col bg-white rounded-3xl p-5 py-7 sm:p-8 md:p-9 lg:p-10 soft-card-shadow min-w-0"
              >
                <div className="flex items-center justify-between pb-4 mb-2 border-b border-zinc-200">
                  <h3 className="text-lg sm:text-xl font-bold text-zinc-900 font-display">
                    Komentar ( {comments.length} )
                  </h3>
                </div>

                <div
                  data-lenis-prevent="true"
                  className="flex-1 min-h-[220px] max-h-[380px] overflow-y-auto overflow-x-hidden custom-scrollbar pr-2 overscroll-contain"
                >
                  <AnimatePresence initial={false}>
                    {comments.map((comment) => (
                      <motion.div
                        key={comment.id}
                        layout
                        initial={{ opacity: 0, y: -14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                        className="py-3.5 border-b border-zinc-200/80 last:border-b-0"
                      >
                        <div className="flex items-start gap-3">
                          {comment.profile_image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={comment.profile_image_url}
                              alt={comment.name}
                              className="w-9 h-9 rounded-full object-cover bg-zinc-100 shrink-0"
                            />
                          ) : (
                            <div className="p-2 rounded-full bg-zinc-100 text-zinc-600 shrink-0">
                              <CircleUserRound className="w-5 h-5" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <h4 className="font-semibold truncate text-sm text-zinc-900">
                                  {comment.name}
                                </h4>
                                {comment.is_pinned && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-[#2c67ed] shrink-0">
                                    <Pin className="w-2.5 h-2.5" />
                                    Pinned
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-zinc-600 whitespace-nowrap shrink-0">
                                {comment.displayDate ??
                                  formatCommentDate(comment.created_at, nowMs)}
                              </span>
                            </div>

                            <p className="text-zinc-700 text-sm break-words leading-relaxed max-w-prose mt-1">
                              {comment.content}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
