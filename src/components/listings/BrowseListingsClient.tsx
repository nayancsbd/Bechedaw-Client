"use client";

import {
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useFetch } from "@/hooks/useFetch";
import { api, ApiClientError } from "@/lib/api";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import type {
  CategoryItem,
  ListingCondition,
  ListingItem,
  PaginatedResponse,
} from "@/types/marketplace";

const PAGE_LIMIT = 12;
const ALL_VALUE = "__all__";

const CONDITION_OPTIONS: Array<{ value: ListingCondition; label: string }> = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
] as const;

type SortOption = (typeof SORT_OPTIONS)[number]["value"];

interface FilterState {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  conditions: ListingCondition[];
  location: string;
  sort: SortOption;
  page: number;
}

const VALID_CONDITIONS = new Set<string>(CONDITION_OPTIONS.map((c) => c.value));
const VALID_SORTS = new Set<string>(SORT_OPTIONS.map((s) => s.value));

function parseFilters(params: URLSearchParams): FilterState {
  const q = params.get("q")?.trim() ?? "";
  const category = params.get("category")?.trim() ?? "";
  const minPrice = params.get("minPrice")?.trim() ?? "";
  const maxPrice = params.get("maxPrice")?.trim() ?? "";
  const location = params.get("location")?.trim() ?? "";
  const rawSort = params.get("sort")?.trim() ?? "newest";
  const sort: SortOption = VALID_SORTS.has(rawSort)
    ? (rawSort as SortOption)
    : "newest";
  const rawPage = Number(params.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const conditions = Array.from(
    new Set(
      params
        .getAll("condition")
        .flatMap((entry) => entry.split(","))
        .map((entry) => entry.trim().toLowerCase())
        .filter((entry): entry is ListingCondition => VALID_CONDITIONS.has(entry)),
    ),
  );

  return { q, category, minPrice, maxPrice, conditions, location, sort, page };
}

function buildSearchParams(
  state: FilterState,
  includeLimit: boolean,
): URLSearchParams {
  const next = new URLSearchParams();
  if (state.q) next.set("q", state.q);
  if (state.category) next.set("category", state.category);
  if (state.minPrice) next.set("minPrice", state.minPrice);
  if (state.maxPrice) next.set("maxPrice", state.maxPrice);
  if (state.conditions.length > 0) {
    next.set("condition", state.conditions.join(","));
  }
  if (state.location) next.set("location", state.location);
  if (state.sort !== "newest") next.set("sort", state.sort);
  if (state.page > 1 || includeLimit) next.set("page", String(state.page));
  if (includeLimit) next.set("limit", String(PAGE_LIMIT));
  return next;
}

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

function isPriceRangeInvalid(minStr: string, maxStr: string): boolean {
  if (!minStr || !maxStr) return false;
  const minVal = Number(minStr);
  const maxVal = Number(maxStr);
  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) return false;
  return minVal > maxVal;
}

interface BrowseListingsClientProps {
  lockedCategory?: CategoryItem;
  basePath?: string;
}

export function BrowseListingsClient({
  lockedCategory,
  basePath = "/listings",
}: BrowseListingsClientProps = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const filters = useMemo(() => {
    const parsed = parseFilters(new URLSearchParams(paramsKey));
    if (lockedCategory) {
      return { ...parsed, category: lockedCategory.id };
    }
    return parsed;
  }, [lockedCategory, paramsKey]);

  const [drafts, setDrafts] = useState<{
    baseKey: string;
    q: string;
    minPrice: string;
    maxPrice: string;
  }>({
    baseKey: paramsKey,
    q: filters.q,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  const [data, setData] = useState<PaginatedResponse<ListingItem> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<ApiClientError | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestFiltersRef = useRef(filters);

  useEffect(() => {
    latestFiltersRef.current = filters;
  }, [filters]);

  const { data: categories } = useFetch<CategoryItem[]>("/api/categories", {
    auth: false,
  });
  const { data: locations } = useFetch<string[]>("/api/listings/locations", {
    auth: false,
  });

  const qInput = drafts.baseKey === paramsKey ? drafts.q : filters.q;
  const minPriceInput =
    drafts.baseKey === paramsKey ? drafts.minPrice : filters.minPrice;
  const maxPriceInput =
    drafts.baseKey === paramsKey ? drafts.maxPrice : filters.maxPrice;

  const priceInvalid = isPriceRangeInvalid(minPriceInput, maxPriceInput);

  const replaceUrl = useCallback(
    (nextState: FilterState) => {
      const stateForUrl = lockedCategory
        ? { ...nextState, category: "" }
        : nextState;
      const sp = buildSearchParams(stateForUrl, false);
      const query = sp.toString();
      router.replace(query ? `${basePath}?${query}` : basePath, {
        scroll: false,
      });
    },
    [basePath, lockedCategory, router],
  );

  const scheduleTextFilterUpdate = useCallback(
    (nextQ: string, nextMin: string, nextMax: string) => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      if (isPriceRangeInvalid(nextMin.trim(), nextMax.trim())) {
        return;
      }
      debounceRef.current = setTimeout(() => {
        const trimmedQ = nextQ.trim();
        const trimmedMin = nextMin.trim();
        const trimmedMax = nextMax.trim();
        const current = latestFiltersRef.current;

        if (
          trimmedQ === current.q &&
          trimmedMin === current.minPrice &&
          trimmedMax === current.maxPrice
        ) {
          return;
        }

        replaceUrl({
          ...current,
          q: trimmedQ,
          minPrice: trimmedMin,
          maxPrice: trimmedMax,
          page: 1,
        });
      }, 350);
    },
    [replaceUrl],
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const fetchListings = useCallback(async (currentFilters: FilterState) => {
    if (isPriceRangeInvalid(currentFilters.minPrice, currentFilters.maxPrice)) {
      setError(
        new ApiClientError(
          400,
          "Minimum price cannot be greater than maximum price.",
        ),
      );
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const apiParams = buildSearchParams(currentFilters, true);
      const result = await api.get<PaginatedResponse<ListingItem>>(
        `/api/listings?${apiParams.toString()}`,
        { auth: false },
      );
      setData(result);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err);
      } else {
        setError(
          new ApiClientError(
            500,
            err instanceof Error ? err.message : "Failed to load listings.",
          ),
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (isPriceRangeInvalid(filters.minPrice, filters.maxPrice)) {
        if (!active) return;
        setError(
          new ApiClientError(
            400,
            "Minimum price cannot be greater than maximum price.",
          ),
        );
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const apiParams = buildSearchParams(filters, true);
        const result = await api.get<PaginatedResponse<ListingItem>>(
          `/api/listings?${apiParams.toString()}`,
          { auth: false },
        );
        if (!active) return;
        setData(result);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiClientError) {
          setError(err);
        } else {
          setError(
            new ApiClientError(
              500,
              err instanceof Error ? err.message : "Failed to load listings.",
            ),
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [filters]);

  const handleSearchChange = (value: string) => {
    setDrafts({
      baseKey: paramsKey,
      q: value,
      minPrice: minPriceInput,
      maxPrice: maxPriceInput,
    });
    scheduleTextFilterUpdate(value, minPriceInput, maxPriceInput);
  };

  const handleMinPriceChange = (value: string) => {
    const cleaned = value.replace(/[^0-9.]/g, "");
    setDrafts({
      baseKey: paramsKey,
      q: qInput,
      minPrice: cleaned,
      maxPrice: maxPriceInput,
    });
    scheduleTextFilterUpdate(qInput, cleaned, maxPriceInput);
  };

  const handleMaxPriceChange = (value: string) => {
    const cleaned = value.replace(/[^0-9.]/g, "");
    setDrafts({
      baseKey: paramsKey,
      q: qInput,
      minPrice: minPriceInput,
      maxPrice: cleaned,
    });
    scheduleTextFilterUpdate(qInput, minPriceInput, cleaned);
  };

  const handleCategoryChange = (value: string | null) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const nextCategory = !value || value === ALL_VALUE ? "" : value;
    replaceUrl({
      ...filters,
      q: qInput.trim(),
      minPrice: priceInvalid ? filters.minPrice : minPriceInput.trim(),
      maxPrice: priceInvalid ? filters.maxPrice : maxPriceInput.trim(),
      category: nextCategory,
      page: 1,
    });
  };

  const handleLocationChange = (value: string | null) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const nextLocation = !value || value === ALL_VALUE ? "" : value;
    replaceUrl({
      ...filters,
      q: qInput.trim(),
      minPrice: priceInvalid ? filters.minPrice : minPriceInput.trim(),
      maxPrice: priceInvalid ? filters.maxPrice : maxPriceInput.trim(),
      location: nextLocation,
      page: 1,
    });
  };

  const handleConditionToggle = (
    condition: ListingCondition,
    checked: boolean,
  ) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const nextConditions = checked
      ? Array.from(new Set([...filters.conditions, condition]))
      : filters.conditions.filter((item) => item !== condition);
    replaceUrl({
      ...filters,
      q: qInput.trim(),
      minPrice: priceInvalid ? filters.minPrice : minPriceInput.trim(),
      maxPrice: priceInvalid ? filters.maxPrice : maxPriceInput.trim(),
      conditions: nextConditions,
      page: 1,
    });
  };

  const handleSortChange = (value: string | null) => {
    if (!value || !VALID_SORTS.has(value)) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    replaceUrl({
      ...filters,
      q: qInput.trim(),
      minPrice: priceInvalid ? filters.minPrice : minPriceInput.trim(),
      maxPrice: priceInvalid ? filters.maxPrice : maxPriceInput.trim(),
      sort: value as SortOption,
      page: 1,
    });
  };

  const handlePageChange = (nextPage: number) => {
    const totalPages = data?.pages ?? 1;
    if (nextPage < 1 || nextPage > totalPages || nextPage === filters.page) {
      return;
    }
    replaceUrl({ ...filters, page: nextPage });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleClearAll = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setDrafts({ baseKey: "", q: "", minPrice: "", maxPrice: "" });
    router.replace(basePath, { scroll: false });
    setMobileOpen(false);
  };

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    (categories ?? []).forEach((cat) => {
      map.set(cat.id, cat.name);
      map.set(cat.name.toLowerCase(), cat.name);
    });
    return map;
  }, [categories]);

  const activeChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onRemove: () => void }> = [];

    if (filters.q) {
      chips.push({
        key: "q",
        label: `Search: "${filters.q}"`,
        onRemove: () => replaceUrl({ ...filters, q: "", page: 1 }),
      });
    }

    if (filters.category && !lockedCategory) {
      const catLabel =
        categoryLabelMap.get(filters.category) ??
        categoryLabelMap.get(filters.category.toLowerCase()) ??
        filters.category;
      chips.push({
        key: "category",
        label: `Category: ${catLabel}`,
        onRemove: () => replaceUrl({ ...filters, category: "", page: 1 }),
      });
    }

    if (filters.minPrice) {
      const parsed = Number(filters.minPrice);
      chips.push({
        key: "minPrice",
        label: `Min: ${Number.isFinite(parsed) ? formatBDT(parsed) : filters.minPrice}`,
        onRemove: () => replaceUrl({ ...filters, minPrice: "", page: 1 }),
      });
    }

    if (filters.maxPrice) {
      const parsed = Number(filters.maxPrice);
      chips.push({
        key: "maxPrice",
        label: `Max: ${Number.isFinite(parsed) ? formatBDT(parsed) : filters.maxPrice}`,
        onRemove: () => replaceUrl({ ...filters, maxPrice: "", page: 1 }),
      });
    }

    filters.conditions.forEach((cond) => {
      chips.push({
        key: `condition-${cond}`,
        label: formatConditionLabel(cond),
        onRemove: () =>
          replaceUrl({
            ...filters,
            conditions: filters.conditions.filter((item) => item !== cond),
            page: 1,
          }),
      });
    });

    if (filters.location) {
      chips.push({
        key: "location",
        label: `Location: ${filters.location}`,
        onRemove: () => replaceUrl({ ...filters, location: "", page: 1 }),
      });
    }

    return chips;
  }, [categoryLabelMap, filters, lockedCategory, replaceUrl]);

  const activeFilterCount = activeChips.length;
  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;
  const currentPage = data?.page ?? filters.page;
  const items = data?.items ?? [];
  const startItem = total === 0 ? 0 : (currentPage - 1) * PAGE_LIMIT + 1;
  const endItem = total === 0 ? 0 : Math.min(currentPage * PAGE_LIMIT, total);
  const pageNumbers = getPageNumbers(currentPage, pages);

  const renderFilterForm = (idPrefix: string) => (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label
          htmlFor={`${idPrefix}-search`}
          className="text-sm font-semibold text-[#1F2937]"
        >
          Search
        </Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]"
            aria-hidden="true"
          />
          <Input
            id={`${idPrefix}-search`}
            type="search"
            value={qInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Title or keyword..."
            className="h-10 rounded-lg border-[#E5E7EB] bg-white pl-9 text-sm text-[#1F2937] placeholder:text-[#6B7280]"
          />
        </div>
      </div>

      {!lockedCategory ? (
        <>
          <Separator className="bg-[#E5E7EB]" />

          <div className="space-y-2">
            <Label
              htmlFor={`${idPrefix}-category`}
              className="text-sm font-semibold text-[#1F2937]"
            >
              Category
            </Label>
            <Select
              value={filters.category || ALL_VALUE}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger
                id={`${idPrefix}-category`}
                className="h-10 w-full rounded-lg border-[#E5E7EB] bg-white text-sm text-[#1F2937]"
              >
                <SelectValue>
                  {(value: string | null) => {
                    if (!value || value === ALL_VALUE) return "All Categories";
                    return (
                      categoryLabelMap.get(value) ??
                      categoryLabelMap.get(value.toLowerCase()) ??
                      "All Categories"
                    );
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                <SelectItem value={ALL_VALUE}>All Categories</SelectItem>
                {(categories ?? []).map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                    {typeof cat.listingCount === "number"
                      ? ` (${cat.listingCount})`
                      : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      ) : null}

      <Separator className="bg-[#E5E7EB]" />

      <div className="space-y-2.5">
        <span className="block text-sm font-semibold text-[#1F2937]">
          Price Range (BDT)
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <Label
              htmlFor={`${idPrefix}-min-price`}
              className="text-xs text-[#6B7280]"
            >
              Min
            </Label>
            <Input
              id={`${idPrefix}-min-price`}
              type="text"
              inputMode="numeric"
              value={minPriceInput}
              onChange={(e) => handleMinPriceChange(e.target.value)}
              placeholder="0"
              aria-invalid={priceInvalid}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white text-sm text-[#1F2937]"
            />
          </div>
          <div className="space-y-1">
            <Label
              htmlFor={`${idPrefix}-max-price`}
              className="text-xs text-[#6B7280]"
            >
              Max
            </Label>
            <Input
              id={`${idPrefix}-max-price`}
              type="text"
              inputMode="numeric"
              value={maxPriceInput}
              onChange={(e) => handleMaxPriceChange(e.target.value)}
              placeholder="Any"
              aria-invalid={priceInvalid}
              className="h-9 rounded-lg border-[#E5E7EB] bg-white text-sm text-[#1F2937]"
            />
          </div>
        </div>
        {priceInvalid ? (
          <p className="text-xs font-medium text-[#DC2626]" role="alert">
            Minimum price cannot exceed maximum price.
          </p>
        ) : null}
      </div>

      <Separator className="bg-[#E5E7EB]" />

      <div className="space-y-3">
        <span className="block text-sm font-semibold text-[#1F2937]">
          Condition
        </span>
        <div className="space-y-2.5">
          {CONDITION_OPTIONS.map((option) => {
            const checkboxId = `${idPrefix}-condition-${option.value}`;
            const checked = filters.conditions.includes(option.value);
            return (
              <label
                key={option.value}
                htmlFor={checkboxId}
                className="flex cursor-pointer items-center gap-2.5 text-sm text-[#1F2937]"
              >
                <Checkbox
                  id={checkboxId}
                  checked={checked}
                  onCheckedChange={(nextChecked) =>
                    handleConditionToggle(option.value, Boolean(nextChecked))
                  }
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <Separator className="bg-[#E5E7EB]" />

      <div className="space-y-2">
        <Label
          htmlFor={`${idPrefix}-location`}
          className="text-sm font-semibold text-[#1F2937]"
        >
          Location
        </Label>
        <Select
          value={filters.location || ALL_VALUE}
          onValueChange={handleLocationChange}
        >
          <SelectTrigger
            id={`${idPrefix}-location`}
            className="h-10 w-full rounded-lg border-[#E5E7EB] bg-white text-sm text-[#1F2937]"
          >
            <SelectValue>
              {(value: string | null) =>
                !value || value === ALL_VALUE ? "All Locations" : value
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="start" alignItemWithTrigger={false}>
            <SelectItem value={ALL_VALUE}>All Locations</SelectItem>
            {(locations ?? []).map((loc) => (
              <SelectItem key={loc} value={loc}>
                {loc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {activeFilterCount > 0 || qInput || minPriceInput || maxPriceInput ? (
        <Button
          type="button"
          variant="outline"
          onClick={handleClearAll}
          className="h-9 w-full rounded-lg border-[#E5E7EB] bg-white text-sm font-medium text-[#1F2937] hover:bg-[#F3F4F2]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Clear All Filters
        </Button>
      ) : null}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {!lockedCategory ? (
        <div className="mb-8 flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
            Marketplace
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1F2937] sm:text-3xl">
            Browse Pre-Owned Listings
          </h1>
          <p className="max-w-2xl text-sm text-[#6B7280] sm:text-base">
            Discover verified second-hand items across Bangladesh with live search,
            category, price, condition, and location filters.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <aside className="hidden lg:sticky lg:top-24 lg:block lg:w-72 lg:shrink-0">
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#1F2937]">
                <SlidersHorizontal
                  className="h-4 w-4 text-[#0F766E]"
                  aria-hidden="true"
                />
                Filters
              </h2>
              {activeFilterCount > 0 ? (
                <Badge className="rounded-full bg-[#CCFBF1] px-2 py-0.5 text-xs font-semibold text-[#0F766E]">
                  {activeFilterCount} active
                </Badge>
              ) : null}
            </div>
            {renderFilterForm("desktop")}
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9 rounded-lg border-[#E5E7EB] bg-white text-sm font-medium text-[#1F2937] lg:hidden"
                    />
                  }
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  Filters
                  {activeFilterCount > 0 ? (
                    <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0F766E] px-1.5 text-[11px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  ) : null}
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="w-[min(22rem,88vw)] overflow-y-auto bg-white p-0"
                >
                  <SheetHeader className="border-b border-[#E5E7EB] p-5">
                    <SheetTitle className="flex items-center gap-2 text-base font-bold text-[#1F2937]">
                      <SlidersHorizontal
                        className="h-4 w-4 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      Filter Listings
                    </SheetTitle>
                    <SheetDescription className="text-xs text-[#6B7280]">
                      Refine results by keyword, category, price, condition, or
                      city.
                    </SheetDescription>
                  </SheetHeader>
                  <div className="p-5">{renderFilterForm("mobile")}</div>
                </SheetContent>
              </Sheet>

              <p className="text-sm text-[#6B7280]">
                {isLoading ? (
                  "Loading listings..."
                ) : total === 0 ? (
                  "0 listings found"
                ) : (
                  <>
                    Showing{" "}
                    <span className="font-semibold text-[#1F2937]">
                      {startItem}–{endItem}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-[#1F2937]">
                      {total}
                    </span>{" "}
                    {total === 1 ? "listing" : "listings"}
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Label
                htmlFor="listings-sort"
                className="shrink-0 text-xs font-medium text-[#6B7280]"
              >
                Sort by
              </Label>
              <Select value={filters.sort} onValueChange={handleSortChange}>
                <SelectTrigger
                  id="listings-sort"
                  className="h-9 w-48 rounded-lg border-[#E5E7EB] bg-white text-sm text-[#1F2937]"
                >
                  <SelectValue>
                    {(value: string | null) =>
                      SORT_OPTIONS.find((opt) => opt.value === value)?.label ??
                      "Newest First"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent align="end" alignItemWithTrigger={false}>
                  {SORT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {activeChips.length > 0 ? (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/25 bg-[#CCFBF1]/70 px-3 py-1 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#CCFBF1]"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">Remove {chip.label}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={handleClearAll}
                className="px-2 py-1 text-xs font-semibold text-[#6B7280] underline-offset-4 transition-colors hover:text-[#DC2626] hover:underline"
              >
                Clear all
              </button>
            </div>
          ) : null}

          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ListingCardSkeleton key={idx} />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Could not load listings"
              message={error.message}
              onRetry={() => void fetchListings(filters)}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching listings found"
              description="Try adjusting your search keywords, widening the price range, or clearing some active filters."
              action={
                activeFilterCount > 0 ? (
                  <Button
                    type="button"
                    onClick={handleClearAll}
                    className="rounded-lg bg-[#0F766E] text-white hover:bg-[#115E59]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reset Filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {pages > 1 ? (
                <div className="mt-10 flex flex-col items-center gap-3">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href={`?page=${Math.max(1, currentPage - 1)}`}
                          onClick={(e) => {
                            e.preventDefault();
                            handlePageChange(currentPage - 1);
                          }}
                          aria-disabled={currentPage <= 1}
                          className={
                            currentPage <= 1
                              ? "pointer-events-none opacity-40"
                              : "cursor-pointer rounded-lg text-[#1F2937] hover:bg-[#F3F4F2]"
                          }
                        />
                      </PaginationItem>

                      {pageNumbers.map((entry, idx) =>
                        entry === "ellipsis" ? (
                          <PaginationItem key={`ellipsis-${idx}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        ) : (
                          <PaginationItem key={entry}>
                            <PaginationLink
                              href={`?page=${entry}`}
                              isActive={entry === currentPage}
                              onClick={(e) => {
                                e.preventDefault();
                                handlePageChange(entry);
                              }}
                              className={
                                entry === currentPage
                                  ? "cursor-pointer rounded-lg border-[#0F766E] bg-[#0F766E] font-semibold text-white hover:bg-[#115E59] hover:text-white"
                                  : "cursor-pointer rounded-lg text-[#1F2937] hover:bg-[#F3F4F2]"
                              }
                            >
                              {entry}
                            </PaginationLink>
                          </PaginationItem>
                        ),
                      )}

                      <PaginationItem>
                        <PaginationNext
                          href={`?page=${Math.min(pages, currentPage + 1)}`}
                          onClick={(e) => {
                            e.preventDefault();
                            handlePageChange(currentPage + 1);
                          }}
                          aria-disabled={currentPage >= pages}
                          className={
                            currentPage >= pages
                              ? "pointer-events-none opacity-40"
                              : "cursor-pointer rounded-lg text-[#1F2937] hover:bg-[#F3F4F2]"
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                  <p className="text-xs text-[#6B7280]">
                    Page {currentPage} of {pages}
                  </p>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
