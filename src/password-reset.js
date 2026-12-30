const resetApi = "/api/auth/password-reset";
const requestTimeoutMs = 15_000;

export const recoveryChannels = {
  whatsapp: "WhatsApp",
  email: "Email",
  sms: "SMS",
};

async function submitReset(step, body, expectedStatus, responseField) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), requestTimeoutMs);

  try {
    const response = await fetch(`${resetApi}/${step}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
      signal: controller.signal,
      body: JSON.stringify(body),
    });

    if (response.status === expectedStatus) {
      if (!responseField) return { status: "ok", data: null };

      const data = await response.json();
      const value = data?.[responseField];
      if (typeof value !== "string" || !value.trim()) return { status: "unavailable" };
      return { status: "ok", data: { [responseField]: value } };
    }

    if (response.status === 429) return { status: "rate-limited" };
    if (response.status === 410) return { status: "expired" };
    if (step === "verify" && response.status === 400) return { status: "invalid-code" };
    if (step === "confirm" && response.status === 422) return { status: "password-rejected" };
    return { status: "unavailable" };
  } catch {
    return { status: controller.signal.aborted ? "timeout" : "unavailable" };
  } finally {
    clearTimeout(timeout);
  }
}

export function requestPasswordReset(email, channel) {
  if (!Object.hasOwn(recoveryChannels, channel)) {
    throw new TypeError("Choose a supported recovery channel.");
  }
  return submitReset("request", { email, channel }, 202, "challengeId");
}

export function verifyResetCode(challengeId, code) {
  return submitReset("verify", { challengeId, code }, 200, "resetGrant");
}

export function confirmPasswordReset(resetGrant, password) {
  return submitReset("confirm", { resetGrant, password }, 204);
}
