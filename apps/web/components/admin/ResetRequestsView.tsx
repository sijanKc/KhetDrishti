"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, XCircle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDate } from "@/lib/format";

export type ResetRequestStatusFilter = "PENDING" | "DONE" | "REJECTED" | "ALL";

export interface AdminResetRequestItem {
  id: string;
  submittedName: string;
  submittedPhone: string;
  status: "PENDING" | "DONE" | "REJECTED";
  createdAt: string;
  handledAt: string | null;
  adminNote: string | null;
  matchedRole: "FARMER" | "EXPERT" | null;
  matchedName: string | null;
  matchedPhoneLast4: string | null;
}

interface ResetRequestsViewProps {
  items: AdminResetRequestItem[];
  statusFilter: ResetRequestStatusFilter;
  page: number;
  pageCount: number;
  totalCount: number;
  failed: boolean;
}

interface IssuedPasswordState {
  requestId: string;
  submittedName: string;
  submittedPhone: string;
  temporaryPassword: string;
}

type ConfirmAction =
  | { kind: "reset"; item: AdminResetRequestItem }
  | { kind: "reject"; item: AdminResetRequestItem }
  | null;

function buildHref(status: ResetRequestStatusFilter, page: number): string {
  const params = new URLSearchParams();
  params.set("status", status);
  if (page > 1) {
    params.set("page", String(page));
  }
  return `/admin/reset-requests?${params.toString()}`;
}

export function ResetRequestsView({
  items,
  statusFilter,
  page,
  pageCount,
  totalCount,
  failed,
}: ResetRequestsViewProps) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const rt = t.admin.resetRequests;

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [issuedPassword, setIssuedPassword] =
    useState<IssuedPasswordState | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  // Clear one-time temporary password when leaving this page.
  useEffect(() => {
    return () => {
      setIssuedPassword(null);
    };
  }, []);

  function closeConfirm() {
    setConfirmAction(null);
    setRejectNote("");
  }

  async function handleCopyPassword() {
    if (!issuedPassword) {
      return;
    }
    setCopyError(false);
    try {
      await navigator.clipboard.writeText(issuedPassword.temporaryPassword);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopyError(true);
    }
  }

  async function handleConfirmReset(item: AdminResetRequestItem) {
    if (busyId) {
      return;
    }
    setBusyId(item.id);
    setError(null);
    setStatusMessage(null);
    setCopied(false);
    setCopyError(false);

    try {
      const response = await fetch(`/api/admin/reset-requests/${item.id}/reset`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await response.json()) as {
        temporaryPassword?: unknown;
      };

      if (!response.ok || typeof data.temporaryPassword !== "string") {
        setError(
          response.status === 409 ? rt.alreadyHandledError : rt.actionError
        );
        return;
      }

      setIssuedPassword({
        requestId: item.id,
        submittedName: item.submittedName,
        submittedPhone: item.submittedPhone,
        temporaryPassword: data.temporaryPassword,
      });
      closeConfirm();
      setStatusMessage(rt.resetSuccess);
      router.refresh();
    } catch {
      setError(rt.actionError);
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmReject(item: AdminResetRequestItem) {
    if (busyId) {
      return;
    }
    setBusyId(item.id);
    setError(null);
    setStatusMessage(null);

    try {
      const response = await fetch(
        `/api/admin/reset-requests/${item.id}/reject`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note: rejectNote.trim() }),
        }
      );

      if (!response.ok) {
        setError(
          response.status === 409 ? rt.alreadyHandledError : rt.actionError
        );
        return;
      }

      closeConfirm();
      setStatusMessage(rt.rejectSuccess);
      router.refresh();
    } catch {
      setError(rt.actionError);
    } finally {
      setBusyId(null);
    }
  }

  function renderMatchBadge(item: AdminResetRequestItem) {
    if (item.matchedRole === "FARMER") {
      return (
        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#14532D]">
          {rt.matchFarmer}
        </span>
      );
    }
    if (item.matchedRole === "EXPERT") {
      return (
        <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-900">
          {rt.matchExpert}
        </span>
      );
    }
    return (
      <span className="inline-flex rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
        {rt.noMatch}
      </span>
    );
  }

  function renderStatusBadge(status: AdminResetRequestItem["status"]) {
    const styles =
      status === "PENDING"
        ? "bg-amber-50 text-amber-900 border border-amber-300"
        : status === "DONE"
          ? "bg-emerald-50 text-[#14532D] border border-emerald-200"
          : "bg-stone-100 text-stone-700 border border-stone-200";
    const label =
      status === "PENDING"
        ? rt.statusPending
        : status === "DONE"
          ? rt.statusDone
          : rt.statusRejected;
    return (
      <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles}`}>
        {label}
      </span>
    );
  }

  function renderActions(item: AdminResetRequestItem) {
    if (item.status !== "PENDING") {
      return (
        <span className="text-xs text-stone-500">
          {item.handledAt ? formatDate(item.handledAt, lang) : "—"}
        </span>
      );
    }

    const canReset =
      item.matchedRole === "FARMER" || item.matchedRole === "EXPERT";
    const isBusy = busyId === item.id;

    return (
      <div className="flex flex-wrap gap-2">
        {canReset && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              setError(null);
              setStatusMessage(null);
              setConfirmAction({ kind: "reset", item });
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#14532D] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0f4224] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:opacity-60"
          >
            <KeyRound className="h-3.5 w-3.5 shrink-0" />
            <span>{rt.resetBtn}</span>
          </button>
        )}
        <button
          type="button"
          disabled={isBusy}
          onClick={() => {
            setError(null);
            setStatusMessage(null);
            setRejectNote("");
            setConfirmAction({ kind: "reject", item });
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:opacity-60"
        >
          <XCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{rt.rejectBtn}</span>
        </button>
      </div>
    );
  }

  const tabs: Array<{ key: ResetRequestStatusFilter; label: string }> = [
    { key: "PENDING", label: rt.filterPending },
    { key: "DONE", label: rt.filterDone },
    { key: "REJECTED", label: rt.filterRejected },
    { key: "ALL", label: rt.filterAll },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">
          {rt.title}
        </h1>
        <p className="mt-1 text-sm text-stone-600">{rt.subtitle}</p>
      </header>

      {/* One-time temporary password panel */}
      {issuedPassword && (
        <section
          role="status"
          aria-live="polite"
          className="space-y-4 rounded-xl border-2 border-[#14532D] bg-emerald-50 p-5"
        >
          <div>
            <h2 className="text-lg font-bold text-[#14532D]">
              {rt.tempPasswordTitle}
            </h2>
            <p className="mt-1 text-sm text-stone-800">
              {issuedPassword.submittedName} ·{" "}
              <span className="font-mono font-semibold">
                {issuedPassword.submittedPhone}
              </span>
            </p>
            <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">
              {rt.tempPasswordWarning}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <code className="rounded-lg border border-stone-300 bg-white px-4 py-3 font-mono text-lg font-bold tracking-wider text-stone-900 select-all">
              {issuedPassword.temporaryPassword}
            </code>
            <button
              type="button"
              onClick={handleCopyPassword}
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-[#14532D] bg-white px-4 text-sm font-semibold text-[#14532D] hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
            >
              {copied ? (
                <Check className="h-4 w-4 shrink-0" />
              ) : (
                <Copy className="h-4 w-4 shrink-0" />
              )}
              <span>{copied ? rt.copiedBtn : rt.copyBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIssuedPassword(null);
                setCopied(false);
                setCopyError(false);
              }}
              className="inline-flex min-h-12 items-center rounded-lg bg-[#14532D] px-5 text-sm font-semibold text-white hover:bg-[#0f4224] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
            >
              {rt.doneBtn}
            </button>
          </div>
          {copyError && (
            <p role="alert" className="text-sm font-medium text-crimson">
              {rt.copyError}
            </p>
          )}
        </section>
      )}

      {/* In-page confirmation panel (no alert/confirm) */}
      {confirmAction && (
        <section
          role="region"
          aria-live="polite"
          className="space-y-4 rounded-xl border border-stone-300 bg-white p-5 shadow-sm"
        >
          <h2 className="text-base font-bold text-stone-900">
            {confirmAction.kind === "reset"
              ? rt.confirmResetTitle
              : rt.confirmRejectTitle}
          </h2>
          <p className="text-sm text-stone-700">
            {confirmAction.item.submittedName} ·{" "}
            <span className="font-mono font-semibold">
              {confirmAction.item.submittedPhone}
            </span>
            {confirmAction.item.matchedName && (
              <>
                {" "}
                ({rt.matchedAccountLabel}: {confirmAction.item.matchedName}, ****
                {confirmAction.item.matchedPhoneLast4})
              </>
            )}
          </p>

          {confirmAction.kind === "reset" ? (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950">
              {rt.confirmResetNote}
            </p>
          ) : (
            <div>
              <label
                htmlFor="reject-note"
                className="block text-sm font-semibold text-stone-800"
              >
                {rt.rejectNoteLabel}
              </label>
              <textarea
                id="reject-note"
                value={rejectNote}
                maxLength={200}
                rows={2}
                onChange={(event) => setRejectNote(event.target.value)}
                placeholder={rt.rejectNotePlaceholder}
                className="mt-1.5 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:outline-2 focus:outline-[#14532D]"
              />
              <p className="mt-1 text-right text-xs text-stone-500">
                {rejectNote.length}/200
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busyId === confirmAction.item.id}
              onClick={() =>
                confirmAction.kind === "reset"
                  ? void handleConfirmReset(confirmAction.item)
                  : void handleConfirmReject(confirmAction.item)
              }
              className="inline-flex min-h-11 items-center rounded-lg bg-[#14532D] px-5 text-sm font-semibold text-white hover:bg-[#0f4224] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] disabled:opacity-60"
            >
              {busyId === confirmAction.item.id
                ? rt.working
                : rt.confirmBtn}
            </button>
            <button
              type="button"
              disabled={busyId === confirmAction.item.id}
              onClick={closeConfirm}
              className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 px-5 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              {rt.cancelBtn}
            </button>
          </div>
        </section>
      )}

      {/* Status feedback */}
      <div aria-live="polite" className="space-y-2">
        {failed && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-crimson"
          >
            {rt.loadError}
          </p>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-crimson"
          >
            {error}
          </p>
        )}
        {statusMessage && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-[#14532D]"
          >
            {statusMessage}
          </p>
        )}
      </div>

      {/* Filter tabs */}
      <nav aria-label={rt.filterLabel} className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildHref(tab.key, 1)}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold transition-colors ${
                active
                  ? "border-[#14532D] bg-[#14532D] text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      {!failed && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center">
          <h2 className="text-lg font-semibold text-stone-900">
            {rt.emptyTitle}
          </h2>
          <p className="mt-2 text-sm text-stone-600">{rt.emptyBody}</p>
        </div>
      ) : !failed ? (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-xs md:block">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-600">
                <tr>
                  <th scope="col" className="px-4 py-3">{rt.colName}</th>
                  <th scope="col" className="px-4 py-3">{rt.colPhone}</th>
                  <th scope="col" className="px-4 py-3">{rt.colMatch}</th>
                  <th scope="col" className="px-4 py-3">{rt.colSubmitted}</th>
                  <th scope="col" className="px-4 py-3">{rt.colStatus}</th>
                  <th scope="col" className="px-4 py-3">{rt.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="px-4 py-3 font-medium text-stone-900">
                      <p>{item.submittedName}</p>
                      {item.adminNote && (
                        <p className="mt-1 max-w-xs text-xs text-stone-500">
                          {rt.notePrefix}: {item.adminNote}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-stone-900">
                      {item.submittedPhone}
                    </td>
                    <td className="px-4 py-3 space-y-1">
                      {renderMatchBadge(item)}
                      {item.matchedName && item.matchedPhoneLast4 && (
                        <p className="text-xs text-stone-600">
                          {item.matchedName} (****{item.matchedPhoneLast4})
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-stone-600">
                      {formatDate(item.createdAt, lang)}
                    </td>
                    <td className="px-4 py-3">
                      {renderStatusBadge(item.status)}
                    </td>
                    <td className="px-4 py-3">{renderActions(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {items.map((item) => (
              <article
                key={item.id}
                className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-stone-900">
                      {item.submittedName}
                    </h2>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-stone-800">
                      {item.submittedPhone}
                    </p>
                  </div>
                  {renderStatusBadge(item.status)}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
                  {renderMatchBadge(item)}
                  {item.matchedName && item.matchedPhoneLast4 && (
                    <span>
                      {item.matchedName} (****{item.matchedPhoneLast4})
                    </span>
                  )}
                </div>
                <p className="text-xs text-stone-500">
                  {formatDate(item.createdAt, lang)}
                </p>
                {item.adminNote && (
                  <p className="rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-700">
                    {rt.notePrefix}: {item.adminNote}
                  </p>
                )}
                {renderActions(item)}
              </article>
            ))}
          </div>

          {/* Pagination */}
          <nav
            aria-label={rt.pagination}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm text-stone-600">
              {rt.pageLabel} {pageCount === 0 ? 0 : page} {rt.ofLabel}{" "}
              {pageCount} · {totalCount} {rt.resultsLabel}
            </p>
            <div className="flex gap-2">
              <Link
                aria-disabled={page <= 1}
                tabIndex={page <= 1 ? -1 : undefined}
                href={buildHref(statusFilter, Math.max(1, page - 1))}
                className={`inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold ${
                  page <= 1
                    ? "pointer-events-none border-stone-200 text-stone-400"
                    : "border-stone-300 text-stone-800 hover:bg-stone-50"
                }`}
              >
                {rt.previous}
              </Link>
              <Link
                aria-disabled={page >= pageCount}
                tabIndex={page >= pageCount ? -1 : undefined}
                href={buildHref(statusFilter, Math.min(pageCount, page + 1))}
                className={`inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold ${
                  page >= pageCount
                    ? "pointer-events-none border-stone-200 text-stone-400"
                    : "border-stone-300 text-stone-800 hover:bg-stone-50"
                }`}
              >
                {rt.next}
              </Link>
            </div>
          </nav>
        </>
      ) : null}
    </div>
  );
}
