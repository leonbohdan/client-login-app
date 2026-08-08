<script lang="ts" setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { authService, type User } from "@/services/authService";

const router = useRouter();

const user = ref<User | null>(null);
const isLoadingUser = ref(true);

// Name section
const newName = ref("");
const nameLoading = ref(false);
const nameSuccess = ref("");
const nameError = ref("");

// Password section
const currentPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const passwordLoading = ref(false);
const passwordSuccess = ref("");
const passwordError = ref("");
const passwordServerErrors = ref<Record<string, string>>({});

const passwordTouched = ref({
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
});

// Email section
const emailPassword = ref("");
const newEmail = ref("");
const confirmEmail = ref("");
const emailLoading = ref(false);
const emailSuccess = ref("");
const emailError = ref("");
const emailServerErrors = ref<Record<string, string>>({});

const emailTouched = ref({
  password: false,
  newEmail: false,
  confirmEmail: false,
});

const emailRegex = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/;

// --- Computed validations ---

const newPasswordError = computed(() => {
  if (!passwordTouched.value.newPassword) return "";
  if (!newPassword.value) return "Password is required";
  if (newPassword.value.length < 6) return "At least 6 characters";
  return "";
});

const confirmPasswordError = computed(() => {
  if (!passwordTouched.value.confirmPassword) return "";
  if (!confirmPassword.value) return "Confirmation is required";
  if (confirmPassword.value !== newPassword.value)
    return "Passwords do not match";
  return "";
});

const currentPasswordError = computed(() => {
  if (!passwordTouched.value.currentPassword) return "";
  if (!currentPassword.value) return "Current password is required";
  return "";
});

const isPasswordFormValid = computed(() => {
  return (
    currentPassword.value.length > 0 &&
    newPassword.value.length >= 6 &&
    confirmPassword.value === newPassword.value
  );
});

const newEmailError = computed(() => {
  if (!emailTouched.value.newEmail) return "";
  if (!newEmail.value.trim()) return "Email is required";
  if (!emailRegex.test(newEmail.value)) return "Please enter a valid email";
  return "";
});

const confirmEmailError = computed(() => {
  if (!emailTouched.value.confirmEmail) return "";
  if (!confirmEmail.value.trim()) return "Confirmation is required";
  if (confirmEmail.value.trim() !== newEmail.value.trim())
    return "Emails do not match";
  return "";
});

const emailPasswordError = computed(() => {
  if (!emailTouched.value.password) return "";
  if (!emailPassword.value) return "Password is required";
  return "";
});

const isEmailFormValid = computed(() => {
  return (
    emailPassword.value.length > 0 &&
    emailRegex.test(newEmail.value) &&
    confirmEmail.value.trim() === newEmail.value.trim()
  );
});

// --- Field error helpers ---

function getPasswordFieldError(field: string) {
  const clientErrors: Record<string, string> = {
    currentPassword: currentPasswordError.value,
    newPassword: newPasswordError.value,
    confirmPassword: confirmPasswordError.value,
  };
  const serverErr = passwordServerErrors.value[field];
  if (serverErr && typeof serverErr === "string" && serverErr !== "null") {
    return serverErr;
  }
  return clientErrors[field] || "";
}

function getEmailFieldError(field: string) {
  const clientErrors: Record<string, string> = {
    password: emailPasswordError.value,
    newEmail: newEmailError.value,
    confirmEmail: confirmEmailError.value,
  };
  const serverErr = emailServerErrors.value[field];
  if (serverErr && typeof serverErr === "string" && serverErr !== "null") {
    return serverErr;
  }
  return clientErrors[field] || "";
}

function clearPasswordServerError(field: string) {
  if (passwordServerErrors.value[field]) {
    const { [field]: _, ...rest } = passwordServerErrors.value;
    passwordServerErrors.value = rest;
  }
}

function clearEmailServerError(field: string) {
  if (emailServerErrors.value[field]) {
    const { [field]: _, ...rest } = emailServerErrors.value;
    emailServerErrors.value = rest;
  }
}

// --- Load user ---

onMounted(async () => {
  try {
    const users = await authService.getUsers();
    // Current user comes from the JWT — extract id from token payload
    const token = localStorage.getItem("accessToken");

    if (token) {
      const payload = JSON.parse(atob(token.split(".", 2)[1]));
      user.value = users.find((u) => u.id === payload.id) || null;

      if (user.value) {
        newName.value = user.value.name || "";
      }
    }
  } catch {
    // ignore
  } finally {
    isLoadingUser.value = false;
  }
});

// --- Handlers ---

async function handleNameSubmit() {
  if (!newName.value.trim() || !user.value) return;

  nameLoading.value = true;
  nameSuccess.value = "";
  nameError.value = "";

  try {
    const updated = await authService.updateName(
      String(user.value.id),
      newName.value.trim(),
    );
    user.value = updated;
    newName.value = updated.name || "";
    nameSuccess.value = "Name updated successfully";
  } catch (error: any) {
    nameError.value = error?.message || "Failed to update name";
  } finally {
    nameLoading.value = false;
  }
}

async function handlePasswordSubmit() {
  passwordTouched.value = {
    currentPassword: true,
    newPassword: true,
    confirmPassword: true,
  };

  if (!isPasswordFormValid.value || !user.value) return;

  passwordLoading.value = true;
  passwordSuccess.value = "";
  passwordError.value = "";
  passwordServerErrors.value = {};

  try {
    await authService.updatePassword(
      String(user.value.id),
      currentPassword.value,
      newPassword.value,
      confirmPassword.value,
    );
    passwordSuccess.value = "Password changed successfully";
    currentPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";
    passwordTouched.value = {
      currentPassword: false,
      newPassword: false,
      confirmPassword: false,
    };
    passwordServerErrors.value = {};
  } catch (error: any) {
    passwordError.value = error?.message || "Failed to change password";
    if (error?.errors) {
      passwordServerErrors.value = error.errors;
    }
  } finally {
    passwordLoading.value = false;
  }
}

async function handleEmailSubmit() {
  emailTouched.value = {
    password: true,
    newEmail: true,
    confirmEmail: true,
  };

  if (!isEmailFormValid.value || !user.value) return;

  emailLoading.value = true;
  emailSuccess.value = "";
  emailError.value = "";
  emailServerErrors.value = {};

  try {
    const updated = await authService.updateEmail(
      String(user.value.id),
      emailPassword.value,
      newEmail.value.trim(),
      confirmEmail.value.trim(),
    );
    user.value = updated;
    emailSuccess.value =
      "Email changed successfully. A notification was sent to your previous address.";
    emailPassword.value = "";
    newEmail.value = "";
    confirmEmail.value = "";
    emailTouched.value = {
      password: false,
      newEmail: false,
      confirmEmail: false,
    };
    emailServerErrors.value = {};
  } catch (error: any) {
    emailError.value = error?.message || "Failed to change email";
    if (error?.errors) {
      emailServerErrors.value = error.errors;
    }
  } finally {
    emailLoading.value = false;
  }
}

async function logout() {
  try {
    await authService.logout();
  } finally {
    localStorage.removeItem("accessToken");
    router.push("/login");
  }
}
</script>

<template>
  <div class="w-full max-w-xl mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-on-background">Profile</h1>
        <p class="text-on-surface-variant text-sm mt-1">
          Manage your account settings
        </p>
      </div>

      <div class="flex items-center gap-2">
        <router-link to="/users" class="nav-btn">
          <svg
            class="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
          Users
        </router-link>

        <button class="logout-btn" @click="logout">
          <svg
            class="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
          Log Out
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="isLoadingUser" class="glass-card rounded-2xl p-12 text-center">
      <svg
        class="animate-spin h-8 w-8 text-primary mx-auto mb-4"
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
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          fill="currentColor"
        />
      </svg>
      <p class="text-on-surface-variant text-sm">Loading profile...</p>
    </div>

    <div v-else-if="user" class="space-y-6">
      <!-- User Info Header -->
      <div class="glass-card rounded-2xl p-6 flex items-center gap-4">
        <div
          class="user-avatar flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold"
        >
          {{ user.name.charAt(0).toUpperCase() }}
        </div>
        <div class="min-w-0">
          <p class="font-semibold text-on-surface text-lg truncate">
            {{ user.name }}
          </p>
          <p class="text-sm text-on-surface-variant truncate">
            {{ user.email }}
          </p>
        </div>
      </div>

      <!-- Change Name -->
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center gap-3 mb-5">
          <div
            class="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10"
          >
            <svg
              class="w-5 h-5 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </div>
          <h2 class="text-base font-semibold text-on-surface">Change Name</h2>
        </div>

        <div
          v-if="nameSuccess"
          class="mb-4 p-3 rounded-xl bg-success/10 border border-success/20"
        >
          <p class="text-success text-sm">{{ nameSuccess }}</p>
        </div>

        <div
          v-if="nameError"
          class="mb-4 p-3 rounded-xl bg-error/10 border border-error/20"
        >
          <p class="text-error text-sm">{{ nameError }}</p>
        </div>

        <form class="space-y-4" novalidate @submit.prevent="handleNameSubmit">
          <div>
            <label
              class="block text-sm font-medium text-on-surface mb-1.5"
              for="profile-name"
              >Display Name</label
            >
            <input
              id="profile-name"
              v-model="newName"
              autocomplete="name"
              class="form-input"
              placeholder="Your name"
              type="text"
            />
          </div>

          <button
            class="submit-btn"
            :disabled="nameLoading || !newName.trim()"
            type="submit"
          >
            <svg
              v-if="nameLoading"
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
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                fill="currentColor"
              />
            </svg>
            {{ nameLoading ? "Saving..." : "Save Name" }}
          </button>
        </form>
      </div>

      <!-- Change Password -->
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center gap-3 mb-5">
          <div
            class="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-warning/10"
          >
            <svg
              class="w-5 h-5 text-warning"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </div>
          <h2 class="text-base font-semibold text-on-surface">
            Change Password
          </h2>
        </div>

        <div
          v-if="passwordSuccess"
          class="mb-4 p-3 rounded-xl bg-success/10 border border-success/20"
        >
          <p class="text-success text-sm">{{ passwordSuccess }}</p>
        </div>

        <div
          v-if="passwordError"
          class="mb-4 p-3 rounded-xl bg-error/10 border border-error/20"
        >
          <p class="text-error text-sm">{{ passwordError }}</p>
        </div>

        <form
          class="space-y-4"
          novalidate
          @submit.prevent="handlePasswordSubmit"
        >
          <div>
            <label
              class="block text-sm font-medium text-on-surface mb-1.5"
              for="profile-current-password"
              >Current Password</label
            >
            <input
              id="profile-current-password"
              v-model="currentPassword"
              autocomplete="current-password"
              class="form-input"
              :class="{
                'input-error': getPasswordFieldError('currentPassword'),
              }"
              placeholder="••••••••"
              type="password"
              @focus="passwordTouched.currentPassword = true"
              @input="clearPasswordServerError('currentPassword')"
            />
            <p
              v-if="getPasswordFieldError('currentPassword')"
              class="field-error"
            >
              {{ getPasswordFieldError("currentPassword") }}
            </p>
          </div>

          <div>
            <label
              class="block text-sm font-medium text-on-surface mb-1.5"
              for="profile-new-password"
              >New Password</label
            >
            <input
              id="profile-new-password"
              v-model="newPassword"
              autocomplete="new-password"
              class="form-input"
              :class="{
                'input-error': getPasswordFieldError('newPassword'),
              }"
              placeholder="••••••••"
              type="password"
              @focus="passwordTouched.newPassword = true"
              @input="clearPasswordServerError('newPassword')"
            />
            <p
              v-if="getPasswordFieldError('newPassword')"
              class="field-error"
            >
              {{ getPasswordFieldError("newPassword") }}
            </p>
          </div>

          <div>
            <label
              class="block text-sm font-medium text-on-surface mb-1.5"
              for="profile-confirm-password"
              >Confirm New Password</label
            >
            <input
              id="profile-confirm-password"
              v-model="confirmPassword"
              autocomplete="new-password"
              class="form-input"
              :class="{
                'input-error': getPasswordFieldError('confirmPassword'),
              }"
              placeholder="••••••••"
              type="password"
              @focus="passwordTouched.confirmPassword = true"
            />
            <p
              v-if="getPasswordFieldError('confirmPassword')"
              class="field-error"
            >
              {{ getPasswordFieldError("confirmPassword") }}
            </p>
          </div>

          <button
            class="submit-btn"
            :disabled="passwordLoading"
            type="submit"
          >
            <svg
              v-if="passwordLoading"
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
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                fill="currentColor"
              />
            </svg>
            {{ passwordLoading ? "Changing..." : "Change Password" }}
          </button>
        </form>
      </div>

      <!-- Change Email -->
      <div class="glass-card rounded-2xl p-6">
        <div class="flex items-center gap-3 mb-5">
          <div
            class="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-info/10"
          >
            <svg
              class="w-5 h-5 text-info"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
              />
            </svg>
          </div>
          <h2 class="text-base font-semibold text-on-surface">Change Email</h2>
        </div>

        <p class="text-on-surface-variant text-xs mb-4">
          A notification will be sent to your current email address ({{
            user.email
          }}).
        </p>

        <div
          v-if="emailSuccess"
          class="mb-4 p-3 rounded-xl bg-success/10 border border-success/20"
        >
          <p class="text-success text-sm">{{ emailSuccess }}</p>
        </div>

        <div
          v-if="emailError"
          class="mb-4 p-3 rounded-xl bg-error/10 border border-error/20"
        >
          <p class="text-error text-sm">{{ emailError }}</p>
        </div>

        <form
          class="space-y-4"
          novalidate
          @submit.prevent="handleEmailSubmit"
        >
          <div>
            <label
              class="block text-sm font-medium text-on-surface mb-1.5"
              for="profile-email-password"
              >Current Password</label
            >
            <input
              id="profile-email-password"
              v-model="emailPassword"
              autocomplete="current-password"
              class="form-input"
              :class="{ 'input-error': getEmailFieldError('password') }"
              placeholder="••••••••"
              type="password"
              @focus="emailTouched.password = true"
              @input="clearEmailServerError('password')"
            />
            <p v-if="getEmailFieldError('password')" class="field-error">
              {{ getEmailFieldError("password") }}
            </p>
          </div>

          <div>
            <label
              class="block text-sm font-medium text-on-surface mb-1.5"
              for="profile-new-email"
              >New Email</label
            >
            <input
              id="profile-new-email"
              v-model="newEmail"
              autocomplete="email"
              class="form-input"
              :class="{ 'input-error': getEmailFieldError('newEmail') }"
              placeholder="new@example.com"
              type="email"
              @focus="emailTouched.newEmail = true"
              @input="clearEmailServerError('newEmail')"
            />
            <p v-if="getEmailFieldError('newEmail')" class="field-error">
              {{ getEmailFieldError("newEmail") }}
            </p>
          </div>

          <div>
            <label
              class="block text-sm font-medium text-on-surface mb-1.5"
              for="profile-confirm-email"
              >Confirm New Email</label
            >
            <input
              id="profile-confirm-email"
              v-model="confirmEmail"
              autocomplete="email"
              class="form-input"
              :class="{ 'input-error': getEmailFieldError('confirmEmail') }"
              placeholder="new@example.com"
              type="email"
              @focus="emailTouched.confirmEmail = true"
            />
            <p v-if="getEmailFieldError('confirmEmail')" class="field-error">
              {{ getEmailFieldError("confirmEmail") }}
            </p>
          </div>

          <button class="submit-btn" :disabled="emailLoading" type="submit">
            <svg
              v-if="emailLoading"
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
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                fill="currentColor"
              />
            </svg>
            {{ emailLoading ? "Changing..." : "Change Email" }}
          </button>
        </form>
      </div>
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

.user-avatar {
  background: linear-gradient(
    135deg,
    var(--v0-primary),
    color-mix(in srgb, var(--v0-primary) 70%, var(--v0-info))
  );
  color: var(--v0-on-primary);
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
  display: inline-flex;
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

.nav-btn,
.logout-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.5rem 1rem;
  border-radius: 0.75rem;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--v0-on-surface);
  background: color-mix(in srgb, var(--v0-surface) 70%, transparent);
  backdrop-filter: blur(8px);
  border: 1px solid color-mix(in srgb, var(--v0-divider) 40%, transparent);
  transition: all 0.2s ease;
  text-decoration: none;
}

.nav-btn:hover {
  background: color-mix(in srgb, var(--v0-primary) 10%, transparent);
  border-color: color-mix(in srgb, var(--v0-primary) 30%, transparent);
  color: var(--v0-primary);
}

.logout-btn:hover {
  background: color-mix(in srgb, var(--v0-error) 10%, transparent);
  border-color: color-mix(in srgb, var(--v0-error) 30%, transparent);
  color: var(--v0-error);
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
