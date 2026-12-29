"use client";

import { useState, useEffect } from "react";
import { Bell, BellRing } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/components/Auth";
import { followCompany, unfollowCompany, getFollowStatus } from "@/lib/api/follows";

const MAX_FOLLOWS = 3;

interface FollowButtonProps {
    companyId: number;
    companyName: string;
}

export default function FollowButton({ companyId, companyName }: FollowButtonProps) {
    const { user, fetchWithAuth } = useAuth();
    const [isFollowing, setIsFollowing] = useState<boolean | null>(null);
    const [followCount, setFollowCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user || companyId === 0) return;

        let cancelled = false;
        getFollowStatus(companyId, fetchWithAuth)
            .then((s) => {
                if (!cancelled) {
                    setIsFollowing(s.isFollowing);
                    setFollowCount(s.followCount);
                }
            })
            .catch(() => {
                // Not authenticated or failed — keep null (renders nothing)
            });

        return () => { cancelled = true; };
    }, [user, companyId, fetchWithAuth]);

    // Not logged in: point to the account page instead of hiding the feature.
    if (!user) {
        return (
            <Link
                href="/auth"
                className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-border-soft px-3.5 text-[14px] font-medium text-ink transition-colors hover:bg-bg3"
            >
                <Bell className="h-4 w-4" aria-hidden />
                Logga in för att bevaka
            </Link>
        );
    }

    // The company isn't in our register, so there is nothing to follow.
    if (companyId === 0) return null;

    // Still loading initial state
    if (isFollowing === null) {
        return (
            <button
                disabled
                aria-label="Laddar bevakningsstatus"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-soft px-3.5 text-[14px] font-medium text-muted opacity-60 cursor-wait"
            >
                <Bell className="h-4 w-4" aria-hidden />
                Bevaka
            </button>
        );
    }

    const atLimit = !isFollowing && followCount >= MAX_FOLLOWS;

    const handleToggle = async () => {
        if (loading) return;
        if (atLimit) {
            setError(`Du kan bevaka max ${MAX_FOLLOWS} bolag.`);
            setTimeout(() => setError(null), 3000);
            return;
        }

        setLoading(true);
        setError(null);

        // Optimistic update
        const nextState = !isFollowing;
        setIsFollowing(nextState);

        try {
            if (nextState) {
                const result = await followCompany(companyId, fetchWithAuth);
                setFollowCount(result.followCount);
            } else {
                const result = await unfollowCompany(companyId, fetchWithAuth);
                setFollowCount(result.followCount);
            }
        } catch (err: unknown) {
            // Roll back optimistic update
            setIsFollowing(!nextState);
            const raw = err && typeof err === 'object' && 'error' in err
                ? String((err as { error: string }).error)
                : 'Något gick fel.';
            // Normalise the backend's unverified-email message
            const msg = raw.toLowerCase().includes('verifiera')
                ? '__unverified__'
                : raw;
            setError(msg);
            setTimeout(() => setError(null), 4000);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={handleToggle}
                disabled={loading}
                aria-label={isFollowing
                    ? `Sluta bevaka ${companyName}`
                    : atLimit
                        ? `Max ${MAX_FOLLOWS} bevakningar uppnådda`
                        : `Bevaka ${companyName}`}
                title={isFollowing ? "Sluta bevaka" : atLimit ? `Max ${MAX_FOLLOWS} bevakningar` : "Bevaka"}
                className={[
                    "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-[14px] font-medium transition-colors",
                    loading ? "opacity-60 cursor-wait" : "cursor-pointer",
                    isFollowing
                        ? "border-accent/40 bg-accent-dim text-accent hover:bg-accent/20"
                        : atLimit
                            ? "border-border bg-bg3 text-faint cursor-not-allowed"
                            : "border-transparent bg-ink text-bg hover:opacity-90"
                ].join(" ")}
            >
                {isFollowing
                    ? <BellRing className="h-4 w-4" aria-hidden />
                    : <Bell className="h-4 w-4" aria-hidden />
                }
                {isFollowing ? "Bevakar" : "Bevaka"}
            </button>

            {error && (
                <div role="alert" className="absolute right-0 top-full mt-2 z-10 w-64 rounded-xl border border-sell/30 bg-bg2 px-3 py-2.5 text-[13px] text-sell shadow-lg">
                    {error === '__unverified__' ? (
                        <>
                            Verifiera din e-postadress för att kunna bevaka bolag. Länken finns i mejlet vi skickade.
                        </>
                    ) : atLimit ? (
                        <>
                            {error}{" "}
                            <Link href="/bevakningslista" className="underline underline-offset-2">Hantera bevakningar</Link>
                        </>
                    ) : error}
                </div>
            )}
        </div>
    );
}