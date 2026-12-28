import { useState } from 'react';
import {
  User,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Check,
} from 'lucide-react';
import type { TranslationDict } from '../i18n';
import {
  getSocialUrl,
  normalizeSocialHandle,
  type UserProfile,
} from '../lib/profile';

interface SupporterProfileCardProps {
  t: TranslationDict;
  profile: UserProfile;
  onChangeProfile: (next: UserProfile) => void;
}

export function SupporterProfileCard({
  t,
  profile,
  onChangeProfile,
}: SupporterProfileCardProps) {
  const [open, setOpen] = useState(true);
  const [justSaved, setJustSaved] = useState(false);

  const updateField = (field: keyof UserProfile, value: string) => {
    const next: UserProfile = {
      ...profile,
      [field]: value,
    };
    onChangeProfile(next);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1200);
  };

  const xNorm = normalizeSocialHandle(profile.xHandle);
  const tkNorm = normalizeSocialHandle(profile.tiktokHandle);
  const igNorm = normalizeSocialHandle(profile.instagramHandle);
  const hasAnySocial = Boolean(xNorm || tkNorm || igNorm);
  const displayName = profile.username.trim();

  return (
    <div className="rounded-3xl border border-slate-800 bg-[#0D1322] p-5 shadow-xl shadow-black/25">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-bold text-white">
                {t.profileTitle}
              </h2>
              {justSaved && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  <Check className="h-2.5 w-2.5" />
                  {t.profileSaved}
                </span>
              )}
            </div>
            <p className="truncate text-[11px] text-slate-400">
              {displayName ? `@${displayName}` : t.profileSubtitle}
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          {/* Custom username */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-300">
              {t.profileUsernameLabel}
            </label>
            <input
              type="text"
              maxLength={32}
              value={profile.username}
              onChange={(e) => updateField('username', e.target.value)}
              placeholder={t.profileUsernamePlaceholder}
              className="h-10 w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 text-sm text-white placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          {/* Social handles */}
          <div className="grid grid-cols-1 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                X (Twitter)
              </label>
              <input
                type="text"
                value={profile.xHandle}
                onChange={(e) => updateField('xHandle', e.target.value)}
                placeholder="@username ili x.com/username"
                className="h-9 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                  TikTok
                </label>
                <input
                  type="text"
                  value={profile.tiktokHandle}
                  onChange={(e) => updateField('tiktokHandle', e.target.value)}
                  placeholder="@tiktok"
                  className="h-9 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                  Instagram
                </label>
                <input
                  type="text"
                  value={profile.instagramHandle}
                  onChange={(e) => updateField('instagramHandle', e.target.value)}
                  placeholder="@instagram"
                  className="h-9 w-full rounded-xl border border-slate-800 bg-slate-950/70 px-3 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500">
            {t.profileHint}
          </p>

          {/* Live badge preview */}
          {(displayName || hasAnySocial) && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {t.profilePreviewLabel}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {displayName && (
                  <span className="rounded-lg bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-300">
                    {displayName}
                  </span>
                )}
                {xNorm && (
                  <a
                    href={getSocialUrl('x', xNorm)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-200 hover:border-slate-500"
                  >
                    X @{xNorm}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
                {tkNorm && (
                  <a
                    href={getSocialUrl('tiktok', tkNorm)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-pink-500/30 bg-pink-500/10 px-2 py-0.5 text-[11px] font-semibold text-pink-200 hover:bg-pink-500/20"
                  >
                    TikTok @{tkNorm}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
                {igNorm && (
                  <a
                    href={getSocialUrl('instagram', igNorm)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[11px] font-semibold text-purple-200 hover:bg-purple-500/20"
                  >
                    IG @{igNorm}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
