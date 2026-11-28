# Backlog

Ideas and known issues that have been discussed but deliberately deferred.

---

## Tap-to-enlarge image viewer

Wishlist images are shown fit-to-box (`h-48 object-contain`), so detail can be hard to make out on a phone — colour, model numbers, size labels, screenshots of product pages.

**Where it matters most:** the Recipient page (`src/app/(app)/partner/partner-wishlist.tsx`), where the Santa needs those details to buy the right thing. Add it to the user's own wishlist (`wishlist-view.tsx`) too for consistency. Skip the add/edit form preview — it only confirms the right photo was picked.

**Approach:**
- One small shared client component (~40 lines, no new dependencies)
- Tapping the image opens a full-screen overlay: dark backdrop, image `object-contain` at max viewport size
- Close on tap anywhere, a close button, or Escape (desktop)
- Don't link to the raw image URL instead — in the installed iOS PWA that leaves the app and returning is clumsy
- No custom pinch-zoom; the full-screen view plus native zoom is enough

---

## Help and onboarding

Users need to understand how the app works, especially privacy ("who sees what"). Proposed, in priority order:

1. **`InfoTip` component** — small "?" popover (native `popover` / `<details>`) placed at points of confusion: wishlist priority, "your Santa sees this list but you never see what's been claimed", Planning/Purchased are private, the two message threads, season status on the dashboard
2. **"Next step" card** on the dashboard, driven by state the dashboard already loads (no wishlist → add items; pairings out → see your person; unread messages)
3. **`/help` page** (how it works, who-sees-what table, FAQ: notifications, installing to home screen, magic link in junk) plus a one-time welcome sheet tracked by a `User.onboardedAt` column (not localStorage — users switch between phone PWA and desktop)

Skip guided-tour libraries (react-joyride etc.) — fragile on mobile with the bottom nav.

---

## Orphaned image files

Image files in `uploads/` are never deleted — only the `WishlistImage` row is removed when an image is removed/replaced, an item or user is deleted, or a test season is wiped. Uploads abandoned in a cancelled form are never referenced at all. Deleted images also remain reachable by URL (the `/uploads` route has no auth; filenames are unguessable UUIDs).

**Fix:** a cleanup step that deletes files in `uploads/` not referenced by any `WishlistImage` and older than ~24h (the age guard protects in-progress uploads). Run from an admin button or after each deploy.

---

## Known small bugs

- **Pairing relaxation order is reversed** — `src/lib/pairing-algorithm.ts` sorts history newest-first and then drops `byYear[0]`, so it relaxes the *most recent* year first; the comment says oldest first. Harmless with one year of history, matters once there are 2–3.
- **Upload spinner hangs on non-JSON errors** — `item-form.tsx` `handleFile` calls `res.json()` unconditionally; an nginx 413 HTML page throws and leaves "Uploading…" stuck. Wrap in try/catch and show a generic "Upload failed".
