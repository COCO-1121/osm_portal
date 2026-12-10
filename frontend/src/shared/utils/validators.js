export const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

export function validateEmailStrict(value, label = "Email Address") {
  const email = (value || "").trim();
  if (!email) {
    return `${label} is required.`;
  }
  if (email.includes("..") || /\s/.test(email) || !STRICT_EMAIL_REGEX.test(email)) {
    return `${label} must be a valid email (e.g. name@domain.com).`;
  }
  return "";
}

export function sanitizePhoneDigits(value, maxDigits = 10) {
  return String(value || "").replace(/\D/g, "").slice(0, maxDigits);
}

export function validatePhoneDigits(digits, label = "Phone Number", minDigits = 10, maxDigits = 10) {
  const cleaned = String(digits || "").replace(/\D/g, "");
  if (!cleaned) {
    return `${label} is required.`;
  }
  if (cleaned.length < minDigits || cleaned.length > maxDigits) {
    if (minDigits === maxDigits) {
      return `${label} must be a valid ${minDigits}-digit number.`;
    }
    return `${label} must be between ${minDigits} and ${maxDigits} digits.`;
  }
  return "";
}

export function extractApiErrorMessage(data, fallback = "Request failed") {
  if (!data) return fallback;
  if (typeof data.detail === "string" && data.detail.trim()) {
    return data.detail;
  }
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    return data.detail
      .map((item) => {
        const field = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : "";
        return field ? `${field}: ${item.msg}` : item.msg;
      })
      .join(" | ");
  }
  if (typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }
  return fallback;
}
