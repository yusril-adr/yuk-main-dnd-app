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
import { StoryStatusEnum } from "@/api/main/modules/master/stories/enums/story-status";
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
import StoryCreateFormActions from "./story-create-form-actions";
import RichTextEditor from "@/app/_components/rich-text-editor";
import { STORY_DESCRIPTION_MAX_LENGTH } from "@/app/(authenticated)/dashboard/master/stories/_constants/story-description";
import { toStoryRewardPayload } from "@/app/(authenticated)/dashboard/master/stories/_utils/story-reward";
import { STORY_REWARD_FIELD_CONFIG } from "@/app/(authenticated)/dashboard/master/stories/_constants/story-reward-field";
import StoryCreateXpGuidePopover from "./story-create-xp-guide-popover";
import StoryRewardLockedPopover from "@/app/(authenticated)/dashboard/master/stories/_components/story-reward-locked-popover";
import {
  createStoryCreateFormSchema,
  type TStoryCreateFormSchema,
} from "./scheme";
import type { TStoryCreateFormProps } from "../../_types/story-create-form-props";
import { useT } from "@/app/_hooks/use-t";
import { useLocale } from "@/app/_hooks/use-locale";
import { localeToBcp47 } from "@/libs/i18n/locales";
import { MASTER_STORIES_CREATE_MESSAGES } from "@/app/(authenticated)/dashboard/master/stories/create/_messages";

const TYPE_MESSAGE_KEY = {
  [StoryTypeEnum.ONESHOT]: "enums.type.oneshot",
  [StoryTypeEnum.CAMPAIGN]: "enums.type.campaign",
} as const;

const LOCATION_MESSAGE_KEY = {
  [StoryLocationTypeEnum.ONLINE]: "enums.location.online",
  [StoryLocationTypeEnum.OFFLINE]: "enums.location.offline",
} as const;

export default function StoryCreateForm({
  onSubmitPayload,
  mutationError,
  isPending,
  isPaused,
  onUploadBanner,
  isUploadingBanner,
}: TStoryCreateFormProps) {
  const { t } = useT(MASTER_STORIES_CREATE_MESSAGES);
  const { locale } = useLocale();
  const bcp47 = localeToBcp47(locale);
  const dateFnsLocale = locale === "id" ? idLocale : enUS;
  const schema = useMemo(
    () => createStoryCreateFormSchema(t, bcp47),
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

  const { control, handleSubmit, setError, setValue, clearErrors } =
    useForm<TStoryCreateFormSchema>({
      resolver: zodResolver(schema),
      defaultValues: {
        bannerFileId: "",
        title: "",
        description: "",
        gameSystem: "",
        maxMembers: "",
        expAwarded: String(STORY_REWARD_FIELD_CONFIG.playerExp.defaultValue),
        pointAwarded: String(STORY_REWARD_FIELD_CONFIG.gold.defaultValue),
        startAt: "",
        locationDetail: "",
        locationLink: "",
        discordChannelLink: "",
        feedbackFormLink: "",
      },
    });

  // Online stories have no location link: the field is disabled and emptied
  const locationType = useWatch({ control, name: "locationType" });
  const isOnline = locationType === StoryLocationTypeEnum.ONLINE;

  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string | null>(null);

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
      setBannerPreviewUrl(URL.createObjectURL(file));
      onUploadBanner(file, {
        onSuccess: (fileId) => setValue("bannerFileId", fileId),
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

  const [submittingStatus, setSubmittingStatus] =
    useState<StoryStatusEnum | null>(null);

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

  const submitPayload = (
    data: TStoryCreateFormSchema,
    status: StoryStatusEnum,
  ) => {
    onSubmitPayload({
      title: data.title,
      description: data.description || undefined,
      status,
      type: data.type,
      game_system: data.gameSystem || undefined,
      max_members: data.maxMembers ? Number(data.maxMembers) : undefined,
      // Always sent: a disabled field holds its config default
      exp_awarded: toStoryRewardPayload(data.expAwarded),
      point_awarded: toStoryRewardPayload(data.pointAwarded),
      // datetime-local is the browser's local time; send it as ISO (UTC)
      start_at: data.startAt ? dayjs(data.startAt).toISOString() : undefined,
      location_type: data.locationType,
      location_detail: data.locationDetail,
      banner_file_id: data.bannerFileId || undefined,
      location_link:
        data.locationType === StoryLocationTypeEnum.ONLINE
          ? undefined
          : data.locationLink || undefined,
      discord_channel_link: data.discordChannelLink || undefined,
      feedback_form_link: data.feedbackFormLink || undefined,
    });
  };

  // Each footer button validates the form, then submits it with its own status
  const onSubmitWithStatus = (status: StoryStatusEnum) => {
    handleSubmit((data) => {
      setSubmittingStatus(status);
      submitPayload(data, status);
    })();
  };

  const isFormDisabled = isPending || isPaused;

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
                  previewUrl={bannerPreviewUrl}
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
                    value={field.value ?? null}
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
                        <StoryCreateXpGuidePopover />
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
                    value={field.value ?? null}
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
          <StoryCreateFormActions
            cancelHref="/dashboard/master/stories"
            disabled={isFormDisabled || isUploadingBanner}
            isPending={isPending}
            submittingStatus={submittingStatus}
            onSubmitWithStatus={onSubmitWithStatus}
          />
        </CardFooter>
      </Card>
    </form>
  );
}
