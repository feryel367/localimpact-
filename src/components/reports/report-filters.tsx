import { Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { CATEGORY_LABELS, PLACE_LABELS, STATUS_LABELS, toOptions } from "@/lib/labels";

type FilterValues = {
  q?: string;
  category?: string;
  place?: string;
  status?: string;
  sort: string;
};

type FilterSelectProps = {
  name: string;
  label: string;
  value?: string;
  allLabel?: string;
  options: { value: string; label: string }[];
};

function FilterSelect({ name, label, value, allLabel, options }: FilterSelectProps) {
  return (
    <div className="space-y-1">
      <Label htmlFor={`filter-${name}`} className="font-mono text-xs">
        {label}
      </Label>
      <NativeSelect id={`filter-${name}`} name={name} defaultValue={value ?? ""} className="w-full">
        {allLabel && <NativeSelectOption value="">{allLabel}</NativeSelectOption>}
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

const SORT_OPTIONS = [
  { value: "impact", label: "Impact" },
  { value: "recent", label: "Plus récents" },
];

export function ReportFilters({ values }: { values: FilterValues }) {
  return (
    <Form
      action="/reports"
      className="ticket-link mb-8 grid gap-3 rounded-lg border-2 border-foreground bg-card p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]"
    >
      <div className="space-y-1 sm:col-span-2 lg:col-span-1">
        <Label htmlFor="filter-q" className="font-mono text-xs">
          Recherche
        </Label>
        <Input id="filter-q" type="search" name="q" defaultValue={values.q} placeholder="Wifi, rampe, lampe…" />
      </div>
      <FilterSelect name="category" label="Catégorie" value={values.category} allLabel="Toutes" options={toOptions(CATEGORY_LABELS)} />
      <FilterSelect name="place" label="Lieu" value={values.place} allLabel="Tous" options={toOptions(PLACE_LABELS)} />
      <FilterSelect name="status" label="Statut" value={values.status} allLabel="Tous" options={toOptions(STATUS_LABELS)} />
      <FilterSelect name="sort" label="Tri" value={values.sort} options={SORT_OPTIONS} />
      <div className="flex items-end gap-1">
        <Button type="submit">
          <Search aria-hidden />
          Filtrer
        </Button>
        <Button variant="ghost" nativeButton={false} render={<Link href="/reports" />}>
          Effacer
        </Button>
      </div>
    </Form>
  );
}
