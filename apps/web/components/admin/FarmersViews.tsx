"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import type { AdminFarmerListQuery } from "@/lib/validation";
import { formatDate } from "@/lib/format";

export interface AdminFarmerListItem {
  id: string;
  name: string;
  maskedPhone: string;
  province: string;
  district: string;
  isActive: boolean;
  createdAt: string;
}

export function FarmersLoading({ detail = false }: { detail?: boolean }) {
  const { t } = useLanguage();
  const label = detail
    ? t.admin.farmers.detail.loading
    : t.admin.farmers.list.loading;

  return (
    <div role="status" aria-live="polite" className="mx-auto max-w-7xl space-y-4">
      <span className="sr-only">{label}</span>
      <div className="h-9 w-48 animate-pulse rounded bg-stone-200" />
      <div className="h-24 animate-pulse rounded-xl bg-white" />
      <div className="h-72 animate-pulse rounded-xl bg-white" />
    </div>
  );
}

interface FarmersListViewProps {
  query: AdminFarmerListQuery;
  provinces: string[];
  items: AdminFarmerListItem[];
  totalFarmers: number;
  pageCount: number;
  summary: {
    total: number;
    active: number;
    inactive: number;
    mustChangePassword: number;
    last7Days: number;
  } | null;
  error?: boolean;
  invalidQuery?: boolean;
}

function getPageHref(query: AdminFarmerListQuery, page: number): string {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status !== "all") params.set("status", query.status);
  if (query.province !== "all") params.set("province", query.province);
  if (query.consent !== "all") params.set("consent", query.consent);
  if (query.registered !== "any") params.set("registered", query.registered);
  if (query.sort !== "newest") params.set("sort", query.sort);
  params.set("page", String(page));
  return `/admin/farmers?${params.toString()}`;
}

export function FarmersListView({
  query,
  provinces,
  items,
  totalFarmers,
  pageCount,
  summary,
  error = false,
  invalidQuery = false,
}: FarmersListViewProps) {
  const { lang, t } = useLanguage();
  const ft = t.admin.farmers;
  const list = ft.list;

  function formatLocation(item: AdminFarmerListItem): string {
    return `${item.province || list.notProvided} · ${
      item.district || list.notProvided
    }`;
  }

  function row(item: AdminFarmerListItem) {
    return (
      <>
        <td className="px-4 py-3 font-semibold text-stone-900">{item.name}</td>
        <td className="px-4 py-3 text-stone-700">{item.maskedPhone}</td>
        <td className="px-4 py-3 text-stone-700">
          {formatLocation(item)}
        </td>
        <td className="px-4 py-3">
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
              item.isActive
                ? "bg-emerald-100 text-emerald-800"
                : "bg-stone-200 text-stone-700"
            }`}
          >
            {item.isActive ? list.active : list.inactive}
          </span>
        </td>
        <td className="px-4 py-3 text-stone-600">{list.notTracked}</td>
        <td className="px-4 py-3 text-stone-600">
          {formatDate(item.createdAt, lang)}
        </td>
        <td className="px-4 py-3">
          <Link
            href={`/admin/farmers/${encodeURIComponent(item.id)}`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#14532D] px-4 text-sm font-semibold text-[#14532D] hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            {list.view}
          </Link>
        </td>
      </>
    );
  }

  function mobileCard(item: AdminFarmerListItem) {
    return (
      <article
        key={item.id}
        className="grid grid-cols-2 gap-x-3 gap-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
      >
        {[
          [list.nameColumn, item.name],
          [list.phoneColumn, item.maskedPhone],
          [list.locationColumn, formatLocation(item)],
          [list.statusLabel, item.isActive ? list.active : list.inactive],
          [list.lastLogin, list.notTracked],
          [list.memberSince, formatDate(item.createdAt, lang)],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <p className="text-xs font-semibold text-stone-500">{label}</p>
            <p className="mt-1 break-words text-sm font-medium text-stone-900">
              {value}
            </p>
          </div>
        ))}
        <Link
          href={`/admin/farmers/${encodeURIComponent(item.id)}`}
          className="col-span-2 inline-flex min-h-11 items-center justify-center rounded-lg border border-[#14532D] px-4 text-sm font-semibold text-[#14532D] hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
        >
          {list.view}
        </Link>
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">
          {list.title}
        </h1>
        <p className="mt-1 text-sm text-stone-600">{list.subtitle}</p>
      </div>

      <section aria-label={list.summaryTitle}>
        <h2 className="sr-only">{list.summaryTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {[
            [list.total, summary?.total ?? "—"],
            [list.active, summary?.active ?? "—"],
            [list.inactive, summary?.inactive ?? "—"],
            [list.mustChangePassword, summary?.mustChangePassword ?? "—"],
            [list.last7Days, summary?.last7Days ?? "—"],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs"
            >
              <p className="text-sm font-medium text-stone-600">{label}</p>
              <p className="mt-1 text-2xl font-bold text-[#14532D]">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <form
        action="/admin/farmers"
        method="get"
        className="grid gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="sm:col-span-2">
          <span className="mb-1 block text-sm font-semibold text-stone-800">
            {list.searchLabel}
          </span>
          <input
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder={list.searchPlaceholder}
            aria-describedby="farmer-search-hint"
            className="min-h-11 w-full rounded-lg border border-stone-300 px-3 text-base"
          />
          <span id="farmer-search-hint" className="mt-1 block text-xs text-stone-500">
            {list.searchHint}
          </span>
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold text-stone-800">
            {list.statusLabel}
          </span>
          <select
            name="status"
            defaultValue={query.status}
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="all">{list.all}</option>
            <option value="active">{list.active}</option>
            <option value="inactive">{list.inactive}</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold text-stone-800">
            {list.provinceLabel}
          </span>
          <select
            name="province"
            defaultValue={query.province}
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="all">{list.allProvinces}</option>
            {provinces.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold text-stone-800">
            {list.consentLabel}
          </span>
          <select
            name="consent"
            defaultValue={query.consent}
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="all">{list.all}</option>
            <option value="yes">{list.yes}</option>
            <option value="no">{list.no}</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold text-stone-800">
            {list.registeredLabel}
          </span>
          <select
            name="registered"
            defaultValue={query.registered}
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="any">{list.anyTime}</option>
            <option value="7d">{list.last7Days}</option>
            <option value="30d">{list.last30Days}</option>
          </select>
        </label>
        <label>
          <span className="mb-1 block text-sm font-semibold text-stone-800">
            {list.sortLabel}
          </span>
          <select
            name="sort"
            defaultValue={query.sort}
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-base"
          >
            <option value="newest">{list.newest}</option>
            <option value="oldest">{list.oldest}</option>
            <option value="name">{list.nameSort}</option>
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="min-h-11 w-full rounded-lg bg-[#14532D] px-5 text-sm font-semibold text-white hover:bg-[#0f4224] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            {list.applyFilters}
          </button>
        </div>
      </form>

      <div aria-live="polite" className="min-h-6 text-sm text-stone-700">
        {invalidQuery && <p role="alert">{list.invalidQuery}</p>}
        {error && <p role="alert">{list.loadError}</p>}
      </div>

      {!invalidQuery && !error && items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center">
          <h2 className="text-lg font-semibold text-stone-900">
            {summary?.total === 0 ? list.noFarmersTitle : list.noMatchesTitle}
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            {summary?.total === 0 ? list.noFarmers : list.noMatches}
          </p>
        </div>
      ) : !invalidQuery && !error ? (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-xs md:block">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-600">
                <tr>
                  {[
                    list.nameColumn,
                    list.phoneColumn,
                    list.locationColumn,
                    list.statusLabel,
                    list.lastLogin,
                    list.memberSince,
                    "",
                  ].map((heading, index) => (
                    <th key={`${heading}-${index}`} scope="col" className="px-4 py-3">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {items.map((item) => (
                  <tr key={item.id} className="align-middle">
                    {row(item)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {items.map(mobileCard)}
          </div>

          <nav
            aria-label={list.pagination}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-sm text-stone-600">
              {list.page} {pageCount === 0 ? 0 : query.page} {list.of} {pageCount}
              {" · "}
              {totalFarmers} {list.results}
            </p>
            <div className="flex gap-2">
              <Link
                aria-disabled={query.page <= 1}
                href={getPageHref(query, Math.max(1, query.page - 1))}
                tabIndex={query.page <= 1 ? -1 : undefined}
                className={`inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold ${
                  query.page <= 1
                    ? "pointer-events-none border-stone-200 text-stone-400"
                    : "border-stone-300 text-stone-800 hover:bg-stone-50"
                }`}
              >
                {list.previous}
              </Link>
              <Link
                aria-disabled={query.page >= pageCount}
                href={getPageHref(query, Math.min(pageCount, query.page + 1))}
                tabIndex={query.page >= pageCount ? -1 : undefined}
                className={`inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold ${
                  query.page >= pageCount
                    ? "pointer-events-none border-stone-200 text-stone-400"
                    : "border-stone-300 text-stone-800 hover:bg-stone-50"
                }`}
              >
                {list.next}
              </Link>
            </div>
          </nav>
        </>
      ) : null}
    </div>
  );
}

export interface AdminFarmerDetail {
  id: string;
  name: string;
  maskedPhone: string;
  province: string;
  district: string;
  palika: string;
  researchConsent: boolean | null;
  isActive: boolean;
  mustChangePassword: boolean;
  memberSince: string;
  scanCount: number;
  plotCount: number;
}

export function FarmerDetailView({ farmer }: { farmer: AdminFarmerDetail }) {
  const { lang, t } = useLanguage();
  const detail = t.admin.farmers.detail;
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [revealedPhone, setRevealedPhone] = useState<string | null>(null);
  const [revealError, setRevealError] = useState<string | null>(null);

  // Never retain revealed full phone number after leaving the page.
  useEffect(() => {
    return () => {
      setRevealedPhone(null);
    };
  }, []);

  async function handleRevealPhone() {
    if (revealing) {
      return;
    }
    setRevealing(true);
    setRevealError(null);
    try {
      const response = await fetch(
        `/api/admin/farmers/${farmer.id}/reveal-phone`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }
      );
      if (response.status === 429) {
        setRevealError(detail.revealRateLimited);
        return;
      }
      if (!response.ok) {
        setRevealError(detail.revealError);
        return;
      }
      const data = (await response.json()) as { phone?: unknown };
      if (typeof data.phone !== "string") {
        setRevealError(detail.revealError);
        return;
      }
      setRevealedPhone(data.phone);
      setConfirmReveal(false);
    } catch {
      setRevealError(detail.revealError);
    } finally {
      setRevealing(false);
    }
  }

  const facts = [
    [detail.name, farmer.name],
    [detail.province, farmer.province || detail.notProvided],
    [detail.district, farmer.district || detail.notProvided],
    [detail.palika, farmer.palika || detail.notProvided],
    [
      detail.researchConsent,
      farmer.researchConsent === null
        ? detail.notProvided
        : farmer.researchConsent
          ? detail.yes
          : detail.no,
    ],
    [detail.status, farmer.isActive ? detail.active : detail.inactive],
    [
      detail.mustChangePassword,
      farmer.mustChangePassword ? detail.required : detail.notRequired,
    ],
    [detail.memberSince, formatDate(farmer.memberSince, lang)],
    [detail.lastLogin, detail.notTracked],
    [detail.scanCount, farmer.scanCount],
    [detail.plotCount, farmer.plotCount],
  ] as const;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/admin/farmers"
        className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-[#14532D] hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
      >
        ← {detail.back}
      </Link>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">
          {farmer.name}
        </h1>
        <p className="mt-1 text-sm text-stone-600">{detail.subtitle}</p>
      </header>

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-bold text-stone-900">{detail.profileTitle}</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg bg-stone-50 p-3 sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              {detail.phone}
            </dt>
            <dd className="mt-1 space-y-2.5 text-sm font-medium text-stone-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-base font-semibold">
                  {revealedPhone ?? farmer.maskedPhone}
                </span>
                {revealedPhone ? (
                  <button
                    type="button"
                    onClick={() => setRevealedPhone(null)}
                    className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 bg-white px-4 text-xs font-semibold text-stone-800 hover:bg-stone-100"
                  >
                    {detail.hidePhone}
                  </button>
                ) : !confirmReveal ? (
                  <button
                    type="button"
                    onClick={() => {
                      setRevealError(null);
                      setConfirmReveal(true);
                    }}
                    className="inline-flex min-h-11 items-center rounded-lg border border-[#14532D] bg-white px-4 text-xs font-semibold text-[#14532D] hover:bg-emerald-50"
                  >
                    {detail.revealPhone}
                  </button>
                ) : null}
              </div>

              {confirmReveal && !revealedPhone && (
                <div
                  role="region"
                  aria-live="polite"
                  className="space-y-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950"
                >
                  <p className="font-medium">{detail.revealConfirmText}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={revealing}
                      onClick={() => void handleRevealPhone()}
                      className="inline-flex min-h-11 items-center rounded-lg bg-[#14532D] px-4 text-xs font-semibold text-white hover:bg-[#0f4224] disabled:opacity-60"
                    >
                      {revealing ? detail.revealing : detail.revealConfirmBtn}
                    </button>
                    <button
                      type="button"
                      disabled={revealing}
                      onClick={() => {
                        setConfirmReveal(false);
                        setRevealError(null);
                      }}
                      className="inline-flex min-h-11 items-center rounded-lg border border-stone-300 bg-white px-4 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                    >
                      {detail.cancel}
                    </button>
                  </div>
                </div>
              )}

              {revealError && (
                <p role="alert" aria-live="polite" className="text-xs font-medium text-crimson">
                  {revealError}
                </p>
              )}
            </dd>
          </div>
          {facts.map(([label, value]) => (
            <div key={label} className="rounded-lg bg-stone-50 p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {label}
              </dt>
              <dd className="mt-1 break-words text-sm font-medium text-stone-900">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs">
        <h2 className="text-lg font-bold text-stone-900">{detail.auditTitle}</h2>
        <p className="mt-2 text-sm text-stone-600" aria-live="polite">
          {detail.auditUnavailable}
        </p>
      </section>
    </div>
  );
}

export function FarmerDetailError() {
  const { t } = useLanguage();
  return (
    <p
      role="alert"
      aria-live="polite"
      className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      {t.admin.farmers.detail.loadError}
    </p>
  );
}
