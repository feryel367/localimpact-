"use client";

import { HandHeart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ChangeEvent } from "react";
import type { SimilarReport } from "@/application/read-models";
import { createReportAction, findSimilarAction } from "@/app/reports/actions";
import { ActionForm } from "@/components/forms/action-form";
import { SelectField, TextAreaField, TextField } from "@/components/forms/fields";
import { MAX_PHOTO_BYTES } from "@/domain/report/photo";
import { REPORT_RULES } from "@/domain/report/report";
import { CATEGORY_LABELS, formatNumber, PLACE_LABELS, toOptions } from "@/lib/labels";

const SEARCH_DELAY_MS = 400;
const MIN_TITLE_LENGTH = 4;

function checkPhotoSize(event: ChangeEvent<HTMLInputElement>) {
  const input = event.currentTarget;
  const isTooLarge = (input.files?.[0]?.size ?? 0) > MAX_PHOTO_BYTES;
  input.setCustomValidity(isTooLarge ? "La photo ne doit pas dépasser 2 Mo." : "");
  input.reportValidity();
}

function DuplicateHints({ matches }: { matches: SimilarReport[] }) {
  if (matches.length === 0) return null;

  return (
    <aside aria-live="polite" className="reveal rounded-lg border-2 border-foreground bg-volt p-4">
      <h2 className="flex items-center gap-2 font-bold">
        <HandHeart className="size-5" aria-hidden />
        Déjà signalé ? Soutenez-le plutôt.
      </h2>
      <ul className="mt-2 space-y-1 text-sm">
        {matches.map((match) => (
          <li key={match.id}>
            <Link href={`/reports/${match.id}`} className="underline">
              <span className="font-mono">{formatNumber(match.number)}</span> {match.title}
            </Link>{" "}
            · {PLACE_LABELS[match.place]} · {match.supportCount} soutien{match.supportCount > 1 ? "s" : ""}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function ReportForm() {
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [matches, setMatches] = useState<SimilarReport[]>([]);

  const canSearch = title.trim().length >= MIN_TITLE_LENGTH && place !== "";

  useEffect(() => {
    if (!canSearch) return;

    let isCurrent = true;
    const timer = setTimeout(async () => {
      const found = await findSimilarAction(title, place);
      if (isCurrent) setMatches(found);
    }, SEARCH_DELAY_MS);

    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [title, place, canSearch]);

  return (
    <ActionForm action={createReportAction} submitLabel="Publier le signalement">
      <TextField
        name="title"
        label="Titre"
        placeholder="Ex. Lampe cassée dans le couloir du bloc A"
        required
        minLength={REPORT_RULES.title.min}
        maxLength={REPORT_RULES.title.max}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField name="category" label="Catégorie" placeholder="Choisir…" options={toOptions(CATEGORY_LABELS)} required defaultValue="" />
        <SelectField
          name="place"
          label="Lieu"
          placeholder="Choisir…"
          options={toOptions(PLACE_LABELS)}
          required
          value={place}
          onChange={(event) => setPlace(event.target.value)}
        />
      </div>

      <DuplicateHints matches={canSearch ? matches : []} />

      <TextAreaField
        name="description"
        label="Description"
        rows={5}
        required
        minLength={REPORT_RULES.description.min}
        maxLength={REPORT_RULES.description.max}
      />
      <TextField
        name="photo"
        label="Photo (facultative)"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hint="JPEG, PNG ou WebP, 2 Mo maximum."
        onChange={checkPhotoSize}
      />
    </ActionForm>
  );
}
