"use client";

import { useState } from "react";
import { Mail, Phone, Store } from "lucide-react";
import type { SlipArea } from "@/core/domain/entities/SlipInfo";
import { apiErrorMessage } from "@/lib/api-error";
import { resolveMediaUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";
import { ImageUploadField } from "@/presentation/components/upload/ImageUploadField";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";
import { useSlipInfo, useUpdateSlipInfo } from "@/presentation/hooks/useVenueSettings";
import { useLanguage } from "@/presentation/providers/LanguageProvider";
import { useToast } from "@/presentation/providers/ToastProvider";
import { Panel, Section, SwitchRow } from "./settings-blocks";
import {
  printedDetails,
  SLIP_AREAS,
  slipInfoDraft,
  slipInfoPayload,
  type AreaDraft,
  type DetailsDraft,
  type LogoChoice,
  type SlipInfoDraft,
} from "./slip-info-draft";

const AREA_TITLE = {
  BAR: "shopSettings.slipRestaurant",
  KTV: "shopSettings.ktvCard",
  SPA: "shopSettings.spaCard",
} as const satisfies Record<SlipArea, string>;

const LOGO_CHOICES = [
  { value: "MAIN", title: "shopSettings.slipMainLogo" },
  { value: "OWN", title: "shopSettings.slipOwnLogo" },
  { value: "NONE", title: "shopSettings.slipNoLogo" },
] as const satisfies readonly { value: LogoChoice; title: string }[];

const FIELDS = [
  { key: "name", title: "shopSettings.slipName", max: 255, type: "text" },
  { key: "address", title: "shopSettings.slipAddress", max: 500, type: "text" },
  { key: "phone", title: "shopSettings.slipPhone", max: 50, type: "tel" },
  { key: "email", title: "shopSettings.slipEmail", max: 255, type: "email" },
] as const;

function DetailsFields({
  id,
  value,
  placeholders,
  className,
  nameError,
  onChange,
}: {
  id: string;
  value: DetailsDraft;
  placeholders?: DetailsDraft;
  className?: string;
  nameError?: string;
  onChange: (patch: Partial<DetailsDraft>) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className={cn("grid gap-4", className)}>
      {FIELDS.map((field) => (
        <div key={field.key} className="space-y-1.5">
          <Label htmlFor={`${id}-${field.key}`}>{t(field.title)}</Label>
          <Input
            id={`${id}-${field.key}`}
            type={field.type}
            maxLength={field.max}
            value={value[field.key]}
            placeholder={placeholders?.[field.key]}
            onChange={(event) => onChange({ [field.key]: event.target.value })}
          />
          {field.key === "name" && nameError ? <p className="text-sm text-red-600">{nameError}</p> : null}
        </div>
      ))}
    </div>
  );
}

function AreaFields({
  area,
  value,
  main,
  onChange,
}: {
  area: SlipArea;
  value: AreaDraft;
  main: DetailsDraft;
  onChange: (patch: Partial<AreaDraft>) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="space-y-4 pb-5 pt-1">
      <DetailsFields
        id={`slip-${area}`}
        className="sm:grid-cols-2"
        value={value}
        placeholders={main}
        onChange={onChange}
      />
      <div className="space-y-3">
        <div role="radiogroup" aria-label={t("shopSettings.slipLogo")} className="flex flex-wrap gap-2">
          {LOGO_CHOICES.map((choice) => (
            <button
              key={choice.value}
              type="button"
              role="radio"
              aria-checked={value.logo === choice.value}
              onClick={() => onChange({ logo: choice.value })}
              className={cn(
                "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                value.logo === choice.value ? "border-mint bg-mint/15" : "border-border hover:border-mint/60",
              )}
            >
              {t(choice.title)}
            </button>
          ))}
        </div>
        {value.logo === "OWN" ? (
          <ImageUploadField
            id={`slip-${area}-logo`}
            label={t("shopSettings.slipLogo")}
            folder="logos"
            square
            hint={t("shopSettings.slipLogoHint")}
            value={value.logoUrl}
            onChange={(logoUrl) => onChange({ logoUrl })}
          />
        ) : null}
      </div>
    </div>
  );
}

function SlipHeaderPreview({ draft, areas }: { draft: SlipInfoDraft; areas: SlipArea[] }) {
  const { t } = useLanguage();
  const [picked, setPicked] = useState<SlipArea>("BAR");
  const area = areas.includes(picked) ? picked : "BAR";
  const printed = printedDetails(draft, area);
  return (
    <Panel title={t("shopSettings.slipPreview")} className="space-y-4">
      {areas.length > 1 ? (
        <div role="tablist" className="flex gap-1 rounded-xl border border-border p-1">
          {areas.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={key === area}
              onClick={() => setPicked(key)}
              className={cn(
                "flex-1 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                key === area ? "bg-mint/20" : "text-muted hover:text-foreground",
              )}
            >
              {t(AREA_TITLE[key])}
            </button>
          ))}
        </div>
      ) : null}
      <div className="mx-auto w-full max-w-72 space-y-1 break-words rounded-sm border border-gray-200 bg-white px-4 py-5 text-center font-mono text-xs text-black shadow-sm">
        {printed.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resolveMediaUrl(printed.logoUrl)}
            alt=""
            className="mx-auto mb-3 max-h-20 max-w-32 object-contain grayscale"
          />
        ) : null}
        <p className="text-lg font-bold uppercase leading-tight">{printed.name}</p>
        {printed.address ? <p>{printed.address}</p> : null}
        {printed.phone ? (
          <p className="flex items-center justify-center gap-1.5">
            <Phone className="size-3 shrink-0" />
            {printed.phone}
          </p>
        ) : null}
        {printed.email ? (
          <p className="flex items-center justify-center gap-1.5">
            <Mail className="size-3 shrink-0" />
            <span className="min-w-0 break-all">{printed.email}</span>
          </p>
        ) : null}
        <div className="!mt-3 border-t-2 border-double border-black" />
        <p className="!mt-3 text-sm font-bold">RECEIPT</p>
        <div aria-hidden className="!mt-3 space-y-2">
          <div className="h-1.5 w-full rounded bg-gray-200" />
          <div className="h-1.5 w-4/5 rounded bg-gray-200" />
          <div className="h-1.5 w-full rounded bg-gray-200" />
        </div>
      </div>
      <p className="text-xs text-muted">{t("shopSettings.slipPreviewHint")}</p>
    </Panel>
  );
}

export function SlipInfoSection({ spaEnabled, ktvEnabled }: { spaEnabled: boolean; ktvEnabled: boolean }) {
  const toast = useToast();
  const { t } = useLanguage();
  const { data: saved, error, isLoading, refetch } = useSlipInfo();
  const update = useUpdateSlipInfo();
  const [edited, setEdited] = useState<SlipInfoDraft | null>(null);

  if (isLoading) return null;
  if (error || !saved) {
    return (
      <Section icon={Store} title={t("shopSettings.slipSection")}>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-red-500">{apiErrorMessage(error, t("shopSettings.slipCouldNotLoad"))}</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t("shopSettings.tryAgain")}
          </Button>
        </div>
      </Section>
    );
  }

  const draft = edited ?? slipInfoDraft(saved);
  const payload = slipInfoPayload(draft);
  const changed =
    edited !== null && JSON.stringify(payload) !== JSON.stringify(slipInfoPayload(slipInfoDraft(saved)));
  const areas = SLIP_AREAS.filter((area) => (area === "SPA" ? spaEnabled : area === "KTV" ? ktvEnabled : true));

  const setMain = (patch: Partial<DetailsDraft>) => setEdited({ ...draft, main: { ...draft.main, ...patch } });
  const setArea = (area: SlipArea, patch: Partial<AreaDraft>) =>
    setEdited({ ...draft, areas: { ...draft.areas, [area]: { ...draft.areas[area], ...patch } } });

  const save = () =>
    update.mutate(payload, {
      onSuccess: () => {
        setEdited(null);
        toast.success(t("shopSettings.slipSaved"));
      },
      onError: (err) => toast.error(apiErrorMessage(err, t("shopSettings.slipCouldNotSave"))),
    });

  return (
    <Section icon={Store} title={t("shopSettings.slipSection")}>
      <p className="text-sm text-muted">{t("shopSettings.slipSectionHint")}</p>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Panel title={t("shopSettings.slipMain")} className="space-y-4">
          <ImageUploadField
            id="slip-main-logo"
            label={t("shopSettings.slipLogo")}
            folder="logos"
            square
            hint={t("shopSettings.slipLogoHint")}
            value={draft.main.logoUrl}
            onChange={(logoUrl) => setMain({ logoUrl })}
          />
          <DetailsFields
            id="slip-main"
            value={draft.main}
            nameError={payload.main.name ? undefined : t("shopSettings.slipNameNeeded")}
            onChange={setMain}
          />
        </Panel>
        <SlipHeaderPreview draft={draft} areas={areas} />
      </div>
      {areas.length > 1 || draft.areas.BAR.on ? (
        <Panel title={t("shopSettings.slipAreas")}>
          <p className="mt-1 text-xs text-muted">{t("shopSettings.slipAreasHint")}</p>
          <div className="divide-y divide-border">
            {areas.map((area) => (
              <div key={area}>
                <SwitchRow
                  title={t(AREA_TITLE[area])}
                  hint={draft.areas[area].on ? t("shopSettings.slipAreaOn") : t("shopSettings.slipAreaOff")}
                  checked={draft.areas[area].on}
                  onChange={(on) => setArea(area, { on })}
                />
                {draft.areas[area].on ? (
                  <AreaFields
                    area={area}
                    value={draft.areas[area]}
                    main={draft.main}
                    onChange={(patch) => setArea(area, patch)}
                  />
                ) : null}
              </div>
            ))}
          </div>
        </Panel>
      ) : null}
      {changed ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-mint/50 bg-background/95 px-5 py-3 shadow-sm">
          <span className="text-sm font-medium">{t("shopSettings.slipUnsaved")}</span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setEdited(null)} disabled={update.isPending}>
              {t("shopSettings.discard")}
            </Button>
            <Button type="button" onClick={save} disabled={update.isPending || !payload.main.name}>
              {update.isPending ? t("shopSettings.saving") : t("shopSettings.slipSave")}
            </Button>
          </div>
        </div>
      ) : null}
    </Section>
  );
}
