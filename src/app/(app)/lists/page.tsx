import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

export const metadata = { title: "All Lists — Secret Santa" };

const priorityConfig = {
  HIGH: { label: "High priority", className: "bg-red-100 text-red-700" },
  NORMAL: { label: "On my list", className: "bg-zinc-100 text-zinc-500" },
  LOW: { label: "Nice to have", className: "bg-zinc-100 text-zinc-400" },
};

// Read-only view of every other participant's wishlist. Gift selections are
// deliberately never loaded here — only a person's Santa may see those.
export default async function ListsPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const userId = session.user.id;
  const year = new Date().getFullYear();

  const [users, season] = await Promise.all([
    db.user.findMany({
      where: { id: { not: userId } },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        displayName: true,
        wishlistItems: {
          orderBy: { displayOrder: "asc" },
          select: {
            id: true,
            title: true,
            description: true,
            url: true,
            price: true,
            priority: true,
            images: { select: { storageUrl: true }, orderBy: { displayOrder: "asc" }, take: 1 },
          },
        },
      },
    }),
    db.season.findUnique({ where: { year }, select: { id: true, generatedAt: true } }),
  ]);

  // Highlight the person this user is Santa for, if pairings exist
  let recipientId: string | null = null;
  if (season?.generatedAt) {
    const pairing = await db.pairing.findUnique({
      where: { seasonId_giverId: { seasonId: season.id, giverId: userId } },
      select: { receiverId: true },
    });
    recipientId = pairing?.receiverId ?? null;
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-zinc-900">All Lists</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Everyone&apos;s wishlists, for gift ideas beyond your Secret Santa
          </p>
        </div>

        {users.length === 0 && (
          <div className="text-center py-16 text-zinc-400">
            <div className="text-5xl mb-4">🎁</div>
            <p className="font-medium text-zinc-500">No one else is here yet</p>
          </div>
        )}

        <ul className="space-y-3">
          {users.map((user) => {
            const name = user.displayName ?? user.name;
            const isRecipient = user.id === recipientId;
            const count = user.wishlistItems.length;

            return (
              <li key={user.id}>
                <details className="group bg-white rounded-xl border border-zinc-200 overflow-hidden">
                  <summary className="flex items-center gap-3 p-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-900 truncate">{name}</span>
                        {isRecipient && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 shrink-0">
                            Your person
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {count === 0 ? "Nothing added yet" : `${count} item${count === 1 ? "" : "s"}`}
                      </p>
                    </div>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="flex-shrink-0 text-zinc-300 transition-transform group-open:rotate-90"
                      aria-hidden
                    >
                      <path
                        d="M6 3l5 5-5 5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </summary>

                  <div className="border-t border-zinc-100 p-4 space-y-3 bg-zinc-50/50">
                    {isRecipient && (
                      <Link
                        href="/partner"
                        className="block text-sm font-medium text-red-700 hover:underline"
                      >
                        You&apos;re {name}&apos;s Secret Santa — plan your gift on the Recipient tab →
                      </Link>
                    )}

                    {count === 0 && (
                      <p className="text-sm text-zinc-400">{name} hasn&apos;t added anything yet.</p>
                    )}

                    {user.wishlistItems.map((item) => {
                      const priority = priorityConfig[item.priority];
                      const imageUrl = item.images[0]?.storageUrl;

                      return (
                        <div key={item.id} className="bg-white rounded-xl border border-zinc-200 p-4">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-xs font-medium px-2 py-0.5 rounded-full ${priority.className}`}
                              >
                                {priority.label}
                              </span>
                              <h3 className="text-base font-semibold leading-snug text-zinc-900">
                                {item.title}
                              </h3>
                            </div>
                            {item.price != null && (
                              <span className="text-sm font-semibold shrink-0 text-emerald-700">
                                ${Number(item.price).toFixed(2)}
                              </span>
                            )}
                          </div>

                          {imageUrl && (
                            <div className="mb-2 rounded-lg overflow-hidden border border-zinc-100">
                              <Image
                                src={imageUrl}
                                alt={item.title}
                                width={400}
                                height={192}
                                className="w-full h-48 object-contain bg-white"
                                unoptimized
                              />
                            </div>
                          )}

                          {item.description && (
                            <p className="text-sm text-zinc-500 mb-2 line-clamp-2">{item.description}</p>
                          )}

                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                            >
                              View item
                              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
                                <path
                                  d="M5.5 1H9v3.5M9 1 4 6M1 3h3v6H1V3z"
                                  stroke="currentColor"
                                  strokeWidth="1.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
