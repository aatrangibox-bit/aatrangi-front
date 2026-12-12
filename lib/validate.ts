export function isBlank(value: string) {
  return !String(value || "").trim();
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isPhone(value: string) {
  return value.replace(/\D/g, "").length >= 10;
}

export function isPin(value: string) {
  return /^\d{6}$/.test(value.trim());
}

export const copy = {
  blank: (label: string) => `We still need your ${label.toLowerCase()}.`,
  email: "That email looks a little unfinished.",
  phone: "A 10-digit phone, please — this house is particular.",
  pin: "PIN is 6 digits in this universe.",
  password: "Six characters at least. House rules.",
  passwordMatch: "The new keys do not match yet.",
  state: "Pick a state from the list.",
  order: "Drop an AAT- number in here.",
  generic: "Something went aatrangi. Try that again."
};

export function emailError(value: string) {
  if (isBlank(value)) return copy.blank("email");
  if (!isEmail(value)) return copy.email;
  return "";
}

export function phoneError(value: string) {
  if (isBlank(value)) return copy.blank("phone");
  if (!isPhone(value)) return copy.phone;
  return "";
}

export function phoneOptionalError(value: string) {
  if (isBlank(value)) return "";
  if (!isPhone(value)) return copy.phone;
  return "";
}

export function pinError(value: string) {
  if (isBlank(value)) return copy.blank("PIN code");
  if (!isPin(value)) return copy.pin;
  return "";
}

export function requiredError(value: string, label: string) {
  return isBlank(value) ? copy.blank(label) : "";
}
