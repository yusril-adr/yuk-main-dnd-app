import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { enUS, id as idLocale } from "date-fns/locale";
import { CalendarDays as CalendarIcon, XIcon } from "lucide-react";
import { Else, If, Then } from "react-if";

import { Card, CardContent, CardFooter } from "@/app/_components/ui/card";
import RequiredFieldLabel from "@/app/_components/required-field-label";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/app/_components/ui/field";
import { Input } from "@/app/_components/ui/input";
import { Textarea } from "@/app/_components/ui/textarea";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/app/_components/ui/combobox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/_components/ui/popover";
import { Calendar } from "@/app/_components/ui/calendar";
import { Button } from "@/app/_components/ui/button";

import MainAPIValidationError from "@/api/main/errors/validation-error";
import { StoryTypeEnum } from "@/api/main/modules/master/stories/enums/story-type";
import { StoryLocationTypeEnum } from "@/api/main/modules/master/stories/enums/story-location-type";
import { applyValidationErrors } from "@/utils/validation-helper";
import { toCamelCase } from "@/utils/format-text";
import dayjs from "@/libs/dayjs";
import {
  CALENDAR_END_MONTH,
  CALENDAR_START_MONTH,
} from "@/common/constants/calendar";
import { cn } from "cn";
import StoryBannerField from "@/app/(authenticated)/dashboard/master/stories/_components/story-banner-field";
import StoryEditFormActions from "./story-edit-form-actions";
import RichTextEditor from "@/app/_components/rich-text-editor";
import { STORY_DESCRIPTION_MAX_LENGTH } from "@/app/(authenticated)/dashboard/master/stories/_constants/story-description";
import { toStoryRewardPayload } from "@/app/(authenticated)/dashboard/master/stories/_utils/story-reward";
import { STORY_REWARD_FIELD_CONFIG } from "@/app/(authenticated)/dashboard/master/stories/_constants/story-reward-field";
import StoryEditXpGuidePopover from "./story-edit-xp-guide-popover";
import StoryRewardLockedPopover from "@/app/(authenticated)/dashboard/master/stories/_components/story-reward-locked-popover";
import {
  createStoryEditFormSchema,
  type TStoryEditFormSchema,
} from "./scheme";
import type { TStoryEditFormProps } from "../../_types/story-edit-form-props";
import { useT } from "@/app/_hooks/use-t";
import { useLocale } from "@/app/_hooks/use-locale";
import { localeToBcp47 } from "@/libs/i18n/locales";
import { MASTER_STORIES_EDIT_MESSAGES } from "@/app/(authenticated)/dashboard/master/stories/[id]/edit/_messages";

const TYPE_MESSAGE_KEY = {
  [StoryTypeEnum.ONESHOT]: "enums.type.oneshot",
  [StoryTypeEnum.CAMPAIGN]: "enums.type.campaign",
} as const;

const LOCATION_MESSAGE_KEY = {
  [StoryLocationTypeEnum.ONLINE]: "enums.location.online",
  [StoryLocationTypeEnum.OFFLINE]: "enums.location.offline",
} as const;

export default function StoryEditForm({
  story,
  isLoading,
  onSubmitPayload,
  mutationError,
  isPending,
  isPaused,
  onUploadBanner,
  isUploadingBanner,
}: TStoryEditFormProps) {
  const { t } = useT(MASTER_STORIES_EDIT_MESSAGES);
  const { locale } = useLocale();
  const bcp47 = localeToBcp47(locale);
  const dateFnsLocale = locale === "id" ? idLocale : enUS;
  const schema = useMemo(
    () => createStoryEditFormSchema(t, bcp47),
    [t, bcp47],
  );
  const typeLabel = useCallback(
    (type: StoryTypeEnum) => t(TYPE_MESSAGE_KEY[type]),
    [t],
  );
  const locationLabel = useCallback(
    (location: StoryLocationTypeEnum) => t(LOCATION_MESSAGE_KEY[location]),
    [t],
  );

  const values = useMemo(
    () => ({
      bannerFileId: "",
      isBannerRemoved: false,
      title: story?.title ?? "",
      // Stored as Markdown
      description: story?.description ?? "",
      type: story?.type as StoryTypeEnum,
      gameSystem: story?.game_system ?? "",
      maxMembers: story?.max_members ? String(story.max_members) : "",
      // A disabled reward field shows its config default, not the stored value
      expAwarded: String(
        STORY_REWARD_FIELD_CONFIG.playerExp.isEditable
          ? (story?.exp_awarded ?? 0)
          : STORY_REWARD_FIELD_CONFIG.playerExp.defaultValue,
      ),
      pointAwarded: String(
        STORY_REWARD_FIELD_CONFIG.gold.isEditable
          ? (story?.point_awarded ?? 0)
          : STORY_REWARD_FIELD_CONFIG.gold.defaultValue,
      ),
      // API returns ISO (UTC); datetime-local needs the browser's local time
      startAt: story?.start_at
        ? dayjs(story.start_at).format("YYYY-MM-DDTHH:mm")
        : "",
      locationType: story?.location_type as StoryLocationTypeEnum,
      locationDetail: story?.location_detail ?? "",
      locationLink:
        story?.location_type === StoryLocationTypeEnum.ONLINE
          ? ""
          : (story?.location_link ?? ""),
      discordChannelLink: story?.discord_channel_link ?? "",
      feedbackFormLink: story?.feedback_form_link ?? "",
    }),
    [story],
  );

  const { control, handleSubmit, setError, setValue, clearErrors } =
    useForm<TStoryEditFormSchema>({
      resolver: zodResolver(schema),
      values,
    });

  // Online stories have no location link: the field is disabled and emptied
  const locationType = useWatch({ control, name: "locationType" });
  const isOnline = locationType === StoryLocationTypeEnum.ONLINE;

  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string | null>(null);
  const isBannerRemoved = useWatch({ control, name: "isBannerRemoved" });
  // New local preview, else the existing banner unless it was removed
  const bannerSrc =
    bannerPreviewUrl ?? (isBannerRemoved ? null : (story?.banner_url ?? null));

  // Revoke the previous local preview when it changes, and on unmount
  useEffect(() => {
    return () => {
      if (bannerPreviewUrl) URL.revokeObjectURL(bannerPreviewUrl);
    };
  }, [bannerPreviewUrl]);

  const onBannerSelect = useCallback(
    (file: File) => {
      clearErrors("bannerFileId");
      setValue("bannerFileId", "");
      setValue("isBannerRemoved", false);
      setBannerPreviewUrl(URL.createObjectURL(file));
      onUploadBanner(file, {
        onSuccess: (fileId) => setValue("bannerFileId", fileId),
        // A failed upload falls back to the existing banner
        onError: () => setBannerPreviewUrl(null),
      });
    },
    [clearErrors, setValue, onUploadBanner],
  );

  const onBannerFileError = useCallback(
    (message: string) => setError("bannerFileId", { message }),
    [setError],
  );

  const onBannerRemove = useCallback(() => {
    clearErrors("bannerFileId");
    setValue("bannerFileId", "");
    setValue("isBannerRemoved", true);
    setBannerPreviewUrl(null);
  }, [clearErrors, setValue]);

  useEffect(() => {
    if (mutationError instanceof MainAPIValidationError) {
      const mappedErrors = mutationError.errors.map((error) => ({
        property: toCamelCase(String(error.property)),
        messages: error.messages,
      }));

      applyValidationErrors(setError, mappedErrors);
    }
  }, [mutationError, setError]);

  const [dateOpen, setDateOpen] = useState(false);

  const onDateSelect = useCallback(
    (
      date: Date | undefined,
      onChange: (value: string) => void,
      currentValue: string,
    ) => {
      if (date) {
        const current = currentValue ? new Date(currentValue) : new Date();
        date.setHours(current.getHours(), current.getMinutes());
        onChange(date.toISOString());
      }
      setDateOpen(false);
    },
    [],
  );

  const onTimeChange = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      onChange: (value: string) => void,
      currentValue: string,
    ) => {
      const [hours, minutes] = e.target.value.split(":").map(Number);
      const date = currentValue ? new Date(currentValue) : new Date();
      date.setHours(hours, minutes);
      onChange(date.toISOString());
    },
    [],
  );

  const onClearStartAt = useCallback((onChange: (value: string) => void) => {
    onChange("");
  }, []);

  const submitPayload = (data: TStoryEditFormSchema) => {
    // undefined = untouched (left out of the JSON), null = remove, string = new banner
    let bannerFileId: string | null | undefined;
    if (data.bannerFileId) {
      bannerFileId = data.bannerFileId;
    } else if (data.isBannerRemoved) {
      bannerFileId = null;
    }

    onSubmitPayload({
      title: data.title,
      // Emptied optional fields are sent as null so the API clears them
      description: data.description || null,
      type: data.type,
      game_system: data.gameSystem || null,
      max_members: data.maxMembers ? Number(data.maxMembers) : null,
      // NOT NULL columns: an emptied field is sent as 0, never null.
      // Disabled reward fields are left out so stored values are kept
      ...(STORY_REWARD_FIELD_CONFIG.playerExp.isEditable && {
        exp_awarded: toStoryRewardPayload(data.expAwarded),
      }),
      ...(STORY_REWARD_FIELD_CONFIG.gold.isEditable && {
        point_awarded: toStoryRewardPayload(data.pointAwarded),
      }),
      // datetime-local is the browser's local time; send it as ISO (UTC)
      start_at: data.startAt ? dayjs(data.startAt).toISOString() : null,
      location_type: data.locationType,
      location_detail: data.locationDetail,
      banner_file_id: bannerFileId,
      // Online stories have no location link: clear any stored one
      location_link:
        data.locationType === StoryLocationTypeEnum.ONLINE
          ? null
          : data.locationLink || null,
      discord_channel_link: data.discordChannelLink || null,
      feedback_form_link: data.feedbackFormLink || null,
    });
  };

  const onSave = handleSubmit((data) => submitPayload(data));

  const isFormDisabled = isPending || isPaused || isLoading;

  return (
    // No submit-type button any more; Enter must not submit
    <form onSubmit={(event) => event.preventDefault()}>
      <Card>
        <CardContent>
          <FieldGroup>
            <Controller
              name="bannerFileId"
              control={control}
              render={({ fieldState }) => (
                <StoryBannerField
                  previewUrl={bannerSrc}
                  isUploading={isUploadingBanner}
                  disabled={isFormDisabled}
                  error={fieldState.error}
                  onFileSelect={onBannerSelect}
                  onFileError={onBannerFileError}
                  onRemove={onBannerRemove}
                />
              )}
            />

            <Controller
              name="title"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <RequiredFieldLabel required htmlFor="title">{t("fields.title")}</RequiredFieldLabel>
                  <Input
                    aria-required
                    id="title"
                    placeholder={t("fields.titlePlaceholder")}
                    disabled={isFormDisabled}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="description"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <FieldLabel id="description-label">{t("fields.description")}</FieldLabel>
                  <RichTextEditor
                    id="description"
                    ariaLabelledBy="description-label"
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder={t("fields.descriptionPlaceholder")}
                    maxLength={STORY_DESCRIPTION_MAX_LENGTH}
                    disabled={isFormDisabled}
                    isInvalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="type"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <RequiredFieldLabel required htmlFor="type">{t("fields.type")}</RequiredFieldLabel>
                  <Combobox
                    id="type"
                    items={Object.values(StoryTypeEnum).filter(
                      (v): v is StoryTypeEnum => typeof v === "number",
                    )}
                    onValueChange={field.onChange}
                    disabled={isFormDisabled}
                    {...field}
                    // Always controlled: field.value is undefined until the story loads
                    // (and on create until picked); null = no selection for Base UI
                    value={field.value ?? null}
                    // Same labels as the detail page (e.g. "oneshot" -> "Oneshot")
                    itemToStringLabel={(item) => typeLabel(item)}
                  >
                    <ComboboxInput aria-required placeholder={t("fields.selectType")} />
                    <ComboboxContent>
                      <ComboboxEmpty>{t("fields.noItemsFound")}</ComboboxEmpty>
                      <ComboboxList>
                        {(item) => (
                          <ComboboxItem key={item} value={item}>
                            {typeLabel(item as StoryTypeEnum)}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="gameSystem"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="gameSystem">{t("fields.gameSystem")}</FieldLabel>
                  <Input
                    id="gameSystem"
                    placeholder={t("fields.gameSystemPlaceholder")}
                    disabled={isFormDisabled}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="maxMembers"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="maxMembers">{t("fields.maxMembers")}</FieldLabel>
                  <Input
                    id="maxMembers"
                    type="number"
                    min={1}
                    placeholder={t("fields.maxMembersPlaceholder")}
                    disabled={isFormDisabled}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Rewards side by side from sm up */}
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-4">
              <Controller
                name="expAwarded"
                control={control}
                render={({ field, fieldState }) => (
                  <Field className="grid" data-invalid={fieldState.invalid}>
                    <div className="flex items-center gap-1">
                      <FieldLabel htmlFor="expAwarded">{t("fields.expAwarded")}</FieldLabel>
                      {STORY_REWARD_FIELD_CONFIG.playerExp.isEditable ? (
                        <StoryEditXpGuidePopover />
                      ) : (
                        <StoryRewardLockedPopover
                          label={t("fields.expAwarded")}
                          description={t("rewards.expLockedNote")}
                        />
                      )}
                    </div>
                    <Input
                      id="expAwarded"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      placeholder="0"
                      disabled={
                        isFormDisabled ||
                        !STORY_REWARD_FIELD_CONFIG.playerExp.isEditable
                      }
                      className={cn(
                        "[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
                        // Fixed values stay readable while disabled
                        !STORY_REWARD_FIELD_CONFIG.playerExp.isEditable &&
                          "disabled:bg-muted/30 disabled:opacity-100",
                      )}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="pointAwarded"
                control={control}
                render={({ field, fieldState }) => (
                  <Field className="grid" data-invalid={fieldState.invalid}>
                    <div className="flex items-center gap-1">
                      <FieldLabel htmlFor="pointAwarded">
                        {t("fields.goldAwarded")}
                      </FieldLabel>
                      {!STORY_REWARD_FIELD_CONFIG.gold.isEditable && (
                        <StoryRewardLockedPopover
                          label={t("fields.goldAwardedShort")}
                          description={t("rewards.goldLockedNote")}
                        />
                      )}
                    </div>
                    <Input
                      id="pointAwarded"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={1}
                      placeholder="0"
                      disabled={
                        isFormDisabled ||
                        !STORY_REWARD_FIELD_CONFIG.gold.isEditable
                      }
                      className={cn(
                        "[&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
                        // Fixed values stay readable while disabled
                        !STORY_REWARD_FIELD_CONFIG.gold.isEditable &&
                          "disabled:bg-muted/30 disabled:opacity-100",
                      )}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="startAt"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("fields.startAt")}</FieldLabel>
                  <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-4">
                    <Popover open={dateOpen} onOpenChange={setDateOpen}>
                      <PopoverTrigger
                        render={
                          <Button
                            variant="outline"
                            data-empty={!field.value}
                            className="justify-start bg-inherit text-left font-normal data-[empty=true]:text-muted-foreground"
                            disabled={isFormDisabled}
                          />
                        }
                      >
                        <CalendarIcon />
                        <If condition={!!field.value}>
                          <Then>
                            {field.value
                              ? dayjs(field.value).locale(locale).format("D MMMM YYYY")
                              : null}
                          </Then>
                          <Else>
                            <span>{t("fields.pickDate")}</span>
                          </Else>
                        </If>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          captionLayout="dropdown"
                          startMonth={CALENDAR_START_MONTH}
                          endMonth={CALENDAR_END_MONTH}
                          defaultMonth={
                            field.value ? new Date(field.value) : undefined
                          }
                          locale={dateFnsLocale}
                          selected={
                            field.value ? new Date(field.value) : undefined
                          }
                          onSelect={(date) =>
                            onDateSelect(date, field.onChange, field.value)
                          }
                        />
                      </PopoverContent>
                    </Popover>
                    <div className="flex gap-2">
                      <Input
                        type="time"
                        disabled={isFormDisabled}
                        value={
                          field.value
                            ? dayjs(field.value).format("HH:mm")
                            : ""
                        }
                        onChange={(e) =>
                          onTimeChange(e, field.onChange, field.value)
                        }
                        className="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                      />
                      <If condition={!!field.value}>
                        <Then>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={isFormDisabled}
                            onClick={() => onClearStartAt(field.onChange)}
                            type="button"
                          >
                            <XIcon />
                          </Button>
                        </Then>
                      </If>
                    </div>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="locationType"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <RequiredFieldLabel required htmlFor="locationType">{t("fields.locationType")}</RequiredFieldLabel>
                  <Combobox
                    id="locationType"
                    items={Object.values(StoryLocationTypeEnum).filter(
                      (v): v is StoryLocationTypeEnum => typeof v === "number",
                    )}
                    onValueChange={(value) => {
                      field.onChange(value);
                      if (value === StoryLocationTypeEnum.ONLINE) {
                        setValue("locationLink", "");
                        clearErrors("locationLink");
                      }
                    }}
                    disabled={isFormDisabled}
                    {...field}
                    // Always controlled: field.value is undefined until the story loads
                    // (and on create until picked); null = no selection for Base UI
                    value={field.value ?? null}
                    // Same labels as the detail page (e.g. "oneshot" -> "Oneshot")
                    itemToStringLabel={(item) => locationLabel(item)}
                  >
                    <ComboboxInput aria-required placeholder={t("fields.selectLocationType")} />
                    <ComboboxContent>
                      <ComboboxEmpty>{t("fields.noItemsFound")}</ComboboxEmpty>
                      <ComboboxList>
                        {(item) => (
                          <ComboboxItem key={item} value={item}>
                            {locationLabel(item as StoryLocationTypeEnum)}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="locationDetail"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <RequiredFieldLabel required htmlFor="locationDetail">
                    {t("fields.locationDetail")}
                  </RequiredFieldLabel>
                  <Textarea
                    aria-required
                    id="locationDetail"
                    placeholder={t("fields.locationDetailPlaceholder")}
                    disabled={isFormDisabled}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="locationLink"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="locationLink">{t("fields.locationLink")}</FieldLabel>
                  <Input
                    id="locationLink"
                    type="url"
                    inputMode="url"
                    placeholder="https://maps.app.goo.gl/..."
                    {...field}
                    // Online stories have no location link
                    disabled={isFormDisabled || isOnline}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="discordChannelLink"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="discordChannelLink">
                    {t("fields.discordChannelLink")}
                  </FieldLabel>
                  <Input
                    id="discordChannelLink"
                    type="url"
                    inputMode="url"
                    placeholder="https://discord.gg/..."
                    disabled={isFormDisabled}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="feedbackFormLink"
              control={control}
              render={({ field, fieldState }) => (
                <Field className="grid" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="feedbackFormLink">
                    {t("fields.feedbackFormLink")}
                  </FieldLabel>
                  <Input
                    id="feedbackFormLink"
                    type="url"
                    inputMode="url"
                    placeholder="https://forms.gle/..."
                    disabled={isFormDisabled}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </CardContent>

        <CardFooter className="border-t-1 pt-4">
          <StoryEditFormActions
            cancelHref="/dashboard/master/stories"
            disabled={isFormDisabled || isUploadingBanner}
            isPending={isPending}
            currentStatus={story?.status}
            onSave={onSave}
          />
        </CardFooter>
      </Card>
    </form>
  );
}
