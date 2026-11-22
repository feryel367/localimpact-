"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useFormErrors } from "./action-form";

type FieldProps = {
  name: string;
  label: string;
  hint?: string;
  children: (control: {
    id: string;
    name: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
  }) => ReactElement;
};

function Field({ name, label, hint, children }: FieldProps) {
  const id = useId();
  const errors = useFormErrors(name);
  const messageId = `${id}-message`;
  const message: ReactNode = errors?.[0] ?? hint;

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        name,
        "aria-invalid": errors ? true : undefined,
        "aria-describedby": message ? messageId : undefined,
      })}
      {message && (
        <p id={messageId} className={errors ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
          {message}
        </p>
      )}
    </div>
  );
}

type Common = { name: string; label: string; hint?: string };

export function TextField({ name, label, hint, ...input }: Common & ComponentProps<typeof Input>) {
  return (
    <Field name={name} label={label} hint={hint}>
      {(control) => <Input {...input} {...control} />}
    </Field>
  );
}

type PasswordFieldProps = Common & Omit<ComponentProps<typeof Input>, "type">;

/** A password input whose content can be revealed, to check for typos before submitting. */
export function PasswordField({ name, label, hint, className, ...input }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <Field name={name} label={label} hint={hint}>
      {(control) => (
        <div className="relative">
          <Input {...input} {...control} type={isVisible ? "text" : "password"} className={`pr-10 ${className ?? ""}`} />
          <button
            type="button"
            onClick={() => setIsVisible((visible) => !visible)}
            aria-label={isVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            aria-pressed={isVisible}
            aria-controls={control.id}
            className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground"
          >
            <Icon className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </Field>
  );
}

export function TextAreaField({ name, label, hint, ...textarea }: Common & ComponentProps<typeof Textarea>) {
  return (
    <Field name={name} label={label} hint={hint}>
      {(control) => <Textarea {...textarea} {...control} />}
    </Field>
  );
}

type SelectFieldProps = Common &
  ComponentProps<typeof NativeSelect> & {
    options: { value: string; label: string }[];
    placeholder?: string;
  };

export function SelectField({ name, label, hint, options, placeholder, ...select }: SelectFieldProps) {
  return (
    <Field name={name} label={label} hint={hint}>
      {(control) => (
        <NativeSelect className="w-full" {...select} {...control}>
          {placeholder && <NativeSelectOption value="">{placeholder}</NativeSelectOption>}
          {options.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
    </Field>
  );
}
