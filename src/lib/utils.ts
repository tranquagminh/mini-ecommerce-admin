import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function cleanServerError(raw: string): string {
  // Strip the repeated "failed to X product:" prefixes the Go service wraps errors in
  const msg = raw.replace(/^(failed to \w+ \w+:\s*)+/gi, "").trim();

  if (!msg) return "An unexpected error occurred.";

  // Map known DB/SQL errors to human-readable messages
  if (/numeric field overflow|SQLSTATE 22003/i.test(msg)) {
    return "A numeric value is too large. Please check your price fields.";
  }
  if (/duplicate key|unique constraint/i.test(msg)) {
    if (/\bslug\b/i.test(msg)) return "A product with this slug already exists. Try a different name.";
    if (/\bsku\b/i.test(msg)) return "A product with this SKU already exists.";
    return "A product with these details already exists.";
  }
  if (/foreign key|violates foreign key/i.test(msg)) {
    return "Invalid reference — please check the category.";
  }
  if (/not null constraint/i.test(msg)) {
    return "A required field is missing.";
  }

  return msg;
}

export function parseApiError(error: unknown): { title: string; description?: string } {
  const axiosError = error as {
    response?: { data?: unknown; status?: number };
    message?: string;
  };

  // Network error — no response at all
  if (!axiosError.response) {
    return { title: "Cannot connect to server. Please check your network." };
  }

  const { data, status } = axiosError.response;

  // JSON response body
  if (typeof data === "object" && data !== null) {
    const d = data as { error?: string; fields?: Record<string, string> };

    // Validation errors with per-field messages
    if (d.fields && Object.keys(d.fields).length > 0) {
      const fieldErrors = Object.values(d.fields);
      if (fieldErrors.length === 1) {
        return { title: fieldErrors[0] };
      }
      return {
        title: `${fieldErrors.length} validation errors`,
        description: fieldErrors.map((e) => `• ${e}`).join("\n"),
      };
    }

    if (d.error) {
      return { title: d.error };
    }
  }

  // Plain-text response body (Go's http.Error returns text/plain)
  if (typeof data === "string") {
    return { title: cleanServerError(data) };
  }

  // Fall back to HTTP status code hints
  if (status === 401) return { title: "Unauthorized. Please log in again." };
  if (status === 403) return { title: "You do not have permission to perform this action." };
  if (status === 404) return { title: "Item not found." };
  if (status === 500) return { title: "Server error. Please try again later." };

  return { title: "An unexpected error occurred." };
}
