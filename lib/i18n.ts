import frCommon from "@/locales/fr/common.json";
import enCommon from "@/locales/en/common.json";

type Messages = Record<string, any>;

const BUNDLES: Record<string, Messages> = {
  fr: { common: frCommon },
  en: { common: enCommon },
};

function getFromPath(obj: Messages, path: string): any {
  return path.split(".").reduce((acc: any, part: string) => (acc != null ? acc[part] : undefined), obj);
}

export function getBundles(locale: string) {
  return BUNDLES[locale] ?? BUNDLES.fr;
}

export function tServer(locale: string, key: string, options?: { defaultValue?: string }) {
  const messages = getBundles(locale);
  const value = getFromPath(messages, key);
  if (typeof value === "string") return value;
  return options?.defaultValue ?? key;
}

