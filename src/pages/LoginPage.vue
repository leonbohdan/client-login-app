<script lang="ts" setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { authService } from "@/services/authService";

const router = useRouter();

const email = ref("");
const password = ref("");
const isLoading = ref(false);
const serverMessage = ref("");
const serverErrors = ref<Record<string, string>>({});

const touched = ref({
  email: false,
  password: false,
});

const emailRegex = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/;

const emailError = computed(() => {
  if (!touched.value.email) return "";
  if (!email.value.trim()) return "Email is required";
  if (!emailRegex.test(email.value)) return "Please enter a valid email";
  return "";
});

const passwordError = computed(() => {
  if (!touched.value.password) return "";
  if (!password.value) return "Password is required";
  return "";
});

const isFormValid = computed(() => {
  return emailRegex.test(email.value) && password.value.length > 0;
});

const getFieldError = (field: string) => {
  const clientErrors: Record<string, string> = {
    email: emailError.value,
    password: passwordError.value,
  };
  return serverErrors.value[field] || clientErrors[field] || "";
};

const handleSubmit = async () => {
  touched.value = { email: true, password: true };

  if (!isFormValid.value) return;

  isLoading.value = true;
  serverMessage.value = "";
  serverErrors.value = {};

  try {
    const data = await authService.login(email.value.trim(), password.value);

    localStorage.setItem("accessToken", data.accessToken);

    router.push("/users");
  } catch (error: any) {
    serverMessage.value = error?.message || "Login failed";
    if (error?.errors) {
      serverErrors.value = error.errors;
    }
  } finally {
    isLoading.value = false;
  }
};

const clearServerError = (field: string) => {
  if (serverErrors.value[field]) {
    const { [field]: _, ...rest } = serverErrors.value;
    serverErrors.value = rest;
  }
};
</script>

<template>
  <div class="w-full max-w-md mx-auto">
    <div class="glass-card rounded-2xl p-8">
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
              d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
            />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-on-background">Welcome Back</h1>
        <p class="text-on-surface-variant text-sm mt-1">
          Sign in to your account
        </p>
      </div>

      <!-- Server Error Message -->
      <div
        v-if="serverMessage"
        class="mb-6 p-4 rounded-xl bg-error/10 border border-error/20"
      >
        <p class="text-error text-sm">{{ serverMessage }}</p>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-5" novalidate>
        <!-- Email -->
        <div>
          <label
            for="login-email"
            class="block text-sm font-medium text-on-surface mb-1.5"
            >Email</label
          >
          <input
            id="login-email"
            v-model="email"
            type="email"
            autocomplete="email"
            placeholder="you@example.com"
            class="form-input"
            :class="{ 'input-error': getFieldError('email') }"
            @focus="touched.email = true"
            @input="clearServerError('email')"
          />
          <p v-if="getFieldError('email')" class="field-error">
            {{ getFieldError("email") }}
          </p>
        </div>

        <!-- Password -->
        <div>
          <label
            for="login-password"
            class="block text-sm font-medium text-on-surface mb-1.5"
            >Password</label
          >
          <input
            id="login-password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
            class="form-input"
            :class="{ 'input-error': getFieldError('password') }"
            @focus="touched.password = true"
            @input="clearServerError('password')"
          />
          <p v-if="getFieldError('password')" class="field-error">
            {{ getFieldError("password") }}
          </p>
        </div>

        <!-- Forgot password link -->
        <div class="text-right -mt-1">
          <router-link
            to="/forgot-password"
            class="text-sm text-primary hover:underline font-medium"
            >Forgot password?</router-link
          >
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
          {{ isLoading ? "Signing in..." : "Sign In" }}
        </button>
      </form>

      <!-- Footer -->
      <p class="text-center text-sm text-on-surface-variant mt-6">
        Don't have an account?
        <router-link
          to="/registration"
          class="text-primary hover:underline font-medium"
          >Create one</router-link
        >
      </p>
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
