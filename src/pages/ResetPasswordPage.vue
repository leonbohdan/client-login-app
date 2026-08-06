<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { authService } from "@/services/authService";

const route = useRoute();

// ── Page load / token validation ──────────────────────────────
const isChecking = ref(true);
const isTokenValid = ref(false);

onMounted(async () => {
  const resetToken = route.params.resetToken as string;

  try {
    await authService.checkResetToken(resetToken);
    isTokenValid.value = true;
  } catch {
    isTokenValid.value = false;
  } finally {
    isChecking.value = false;
  }
});

// ── Password form ──────────────────────────────────────────────
const password = ref("");
const confirmPassword = ref("");
const isLoading = ref(false);
const isSuccess = ref(false);
const serverMessage = ref("");

const touched = ref({
  password: false,
  confirmPassword: false,
});

const passwordError = computed(() => {
  if (!touched.value.password) return "";
  if (!password.value) return "Password is required";
  if (password.value.length < 6) return "At least 6 characters";
  return "";
});

const confirmPasswordError = computed(() => {
  if (!touched.value.confirmPassword) return "";
  if (!confirmPassword.value) return "Please confirm your password";
  if (confirmPassword.value !== password.value) return "Passwords do not match";
  return "";
});

const isFormValid = computed(
  () => password.value.length >= 6 && password.value === confirmPassword.value,
);

const handleSubmit = async () => {
  touched.value = { password: true, confirmPassword: true };

  if (!isFormValid.value) return;

  isLoading.value = true;
  serverMessage.value = "";

  try {
    const resetToken = route.params.resetToken as string;
    await authService.resetPassword(resetToken, password.value, confirmPassword.value);
    isSuccess.value = true;
  } catch (error: any) {
    serverMessage.value =
      error?.message || "Something went wrong. The link may have expired.";
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="w-full max-w-md mx-auto">
    <div class="glass-card rounded-2xl p-8">
      <!-- Loading state -->
      <template v-if="isChecking">
        <div class="text-center">
          <div
            class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6"
          >
            <svg
              class="animate-spin h-8 w-8 text-primary"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          </div>
          <h1 class="text-xl font-bold text-on-background mb-2">
            Verifying link...
          </h1>
          <p class="text-on-surface-variant text-sm">
            Please wait while we verify your reset link
          </p>
        </div>
      </template>

      <!-- Invalid token state -->
      <template v-else-if="!isTokenValid">
        <div class="text-center">
          <div
            class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-error/10 mb-6 animate-bounce-in"
          >
            <svg
              class="w-8 h-8 text-error"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-on-background mb-2">
            Link Expired
          </h1>
          <p class="text-on-surface-variant text-sm mb-8">
            This password reset link is invalid or has already been used. Please
            request a new one.
          </p>
          <router-link to="/forgot-password" class="submit-btn inline-flex">
            Request New Link
          </router-link>
        </div>
      </template>

      <!-- Success state -->
      <template v-else-if="isSuccess">
        <div class="text-center">
          <div
            class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/10 mb-6 animate-bounce-in"
          >
            <svg
              class="w-8 h-8 text-success"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-on-background mb-2">
            Password Updated!
          </h1>
          <p class="text-on-surface-variant text-sm mb-8">
            Your password has been successfully changed. You can now sign in
            with your new password.
          </p>
          <router-link to="/login" class="submit-btn inline-flex">
            Go to Sign In
          </router-link>
        </div>
      </template>

      <!-- Form state -->
      <template v-else>
        <!-- Header -->
        <div class="text-center mb-8">
          <div
            class="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 mb-4"
          >
            <svg
              class="w-7 h-7 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h1 class="text-2xl font-bold text-on-background">
            Set New Password
          </h1>
          <p class="text-on-surface-variant text-sm mt-1">
            Choose a strong password for your account
          </p>
        </div>

        <!-- Server Error -->
        <div
          v-if="serverMessage"
          class="mb-6 p-4 rounded-xl bg-error/10 border border-error/20"
        >
          <p class="text-error text-sm">{{ serverMessage }}</p>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-5" novalidate>
          <!-- New Password -->
          <div>
            <label
              for="reset-password"
              class="block text-sm font-medium text-on-surface mb-1.5"
            >
              New Password
            </label>
            <input
              id="reset-password"
              v-model="password"
              type="password"
              autocomplete="new-password"
              placeholder="••••••••"
              class="form-input"
              :class="{ 'input-error': passwordError }"
              @focus="touched.password = true"
            />
            <p v-if="passwordError" class="field-error">{{ passwordError }}</p>
          </div>

          <!-- Confirm Password -->
          <div>
            <label
              for="reset-confirm-password"
              class="block text-sm font-medium text-on-surface mb-1.5"
            >
              Confirm Password
            </label>
            <input
              id="reset-confirm-password"
              v-model="confirmPassword"
              type="password"
              autocomplete="new-password"
              placeholder="••••••••"
              class="form-input"
              :class="{ 'input-error': confirmPasswordError }"
              @focus="touched.confirmPassword = true"
            />
            <p v-if="confirmPasswordError" class="field-error">
              {{ confirmPasswordError }}
            </p>
          </div>

          <!-- Submit -->
          <button type="submit" :disabled="isLoading" class="submit-btn w-full">
            <svg
              v-if="isLoading"
              class="animate-spin -ml-1 mr-2 h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            {{ isLoading ? "Updating..." : "Update Password" }}
          </button>
        </form>
      </template>
    </div>
  </div>
</template>

<style scoped>
.glass-card {
  background: color-mix(in srgb, var(--v0-surface) 70%, transparent);
  backdrop-filter: blur(16px);
  border: 1px solid color-mix(in srgb, var(--v0-divider) 40%, transparent);
  box-shadow:
    0 4px 6px -1px rgb(0 0 0 / 0.1),
    0 2px 4px -2px rgb(0 0 0 / 0.1),
    inset 0 1px 0 0 rgb(255 255 255 / 0.05);
}

.form-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border-radius: 0.75rem;
  border: 1px solid color-mix(in srgb, var(--v0-divider) 60%, transparent);
  background: color-mix(in srgb, var(--v0-surface-tint) 50%, transparent);
  color: var(--v0-on-surface);
  font-size: 0.875rem;
  transition: all 0.2s ease;
  outline: none;
}

.form-input::placeholder {
  color: var(--v0-on-surface-variant);
  opacity: 0.5;
}

.form-input:focus {
  border-color: var(--v0-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--v0-primary) 15%, transparent);
}

.form-input.input-error {
  border-color: var(--v0-error);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--v0-error) 10%, transparent);
}

.field-error {
  margin-top: 0.375rem;
  font-size: 0.75rem;
  color: var(--v0-error);
  animation: slideDown 0.2s ease;
}

.submit-btn {
  align-items: center;
  justify-content: center;
  padding: 0.625rem 1.5rem;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--v0-on-primary);
  background: linear-gradient(
    135deg,
    var(--v0-primary),
    color-mix(in srgb, var(--v0-primary) 80%, var(--v0-info))
  );
  border: none;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px color-mix(in srgb, var(--v0-primary) 30%, transparent);
  text-decoration: none;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--v0-primary) 40%, transparent);
}

.submit-btn:active:not(:disabled) {
  transform: translateY(0);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.text-success {
  color: var(--v0-success, #22c55e);
}
.bg-success\/10 {
  background-color: color-mix(
    in srgb,
    var(--v0-success, #22c55e) 10%,
    transparent
  );
}
.text-error {
  color: var(--v0-error);
}
.bg-error\/10 {
  background-color: color-mix(in srgb, var(--v0-error) 10%, transparent);
}
.border-error\/20 {
  border-color: color-mix(in srgb, var(--v0-error) 20%, transparent);
}

.animate-bounce-in {
  animation: bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes bounceIn {
  from {
    opacity: 0;
    transform: scale(0.3);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
