<script lang="ts" setup>
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { authService } from "@/services/authService";

const router = useRouter();

const name = ref("");
const email = ref("");
const password = ref("");
const isLoading = ref(false);
const serverMessage = ref("");
const successMessage = ref("");
const serverErrors = ref<Record<string, string>>({});

const touched = ref({
  name: false,
  email: false,
  password: false,
});

const emailRegex = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/;

const nameError = computed(() => {
  if (!touched.value.name) return "";
  if (!name.value.trim()) return "Name is required";
  return "";
});

const emailError = computed(() => {
  if (!touched.value.email) return "";
  if (!email.value.trim()) return "Email is required";
  if (!emailRegex.test(email.value)) return "Please enter a valid email";
  return "";
});

const passwordError = computed(() => {
  if (!touched.value.password) return "";
  if (!password.value) return "Password is required";
  if (password.value.length < 6)
    return "Password must be at least 6 characters";
  return "";
});

const isFormValid = computed(() => {
  return (
    name.value.trim() &&
    emailRegex.test(email.value) &&
    password.value.length >= 6
  );
});

function getFieldError(field: string) {
  const clientErrors: Record<string, string> = {
    name: nameError.value,
    email: emailError.value,
    password: passwordError.value,
  };
  return serverErrors.value[field] || clientErrors[field] || "";
}

async function handleSubmit() {
  touched.value = { name: true, email: true, password: true };

  if (!isFormValid.value) return;

  isLoading.value = true;
  serverMessage.value = "";
  serverErrors.value = {};
  successMessage.value = "";

  try {
    await authService.register(
      name.value.trim(),
      email.value.trim(),
      password.value,
    );

    successMessage.value =
      "Registration successful! Please check your email to verify your account.";
    name.value = "";
    email.value = "";
    password.value = "";
    touched.value = { name: false, email: false, password: false };
  } catch (error: any) {
    serverMessage.value = error?.message || "Registration failed";
    if (error?.errors) {
      serverErrors.value = error.errors;
    }
  } finally {
    isLoading.value = false;
  }
}

function clearServerError(field: string) {
  if (serverErrors.value[field]) {
    const { [field]: _, ...rest } = serverErrors.value;
    serverErrors.value = rest;
  }
}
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
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
            />
          </svg>
        </div>

        <h1 class="text-2xl font-bold text-on-background">Create Account</h1>

        <p class="text-on-surface-variant text-sm mt-1">
          Sign up to get started
        </p>
      </div>

      <!-- Success Message -->
      <div
        v-if="successMessage"
        class="mb-6 p-4 rounded-xl bg-success/10 border border-success/20"
      >
        <p class="text-success text-sm">{{ successMessage }}</p>
      </div>

      <!-- Server Error Message -->
      <div
        v-if="serverMessage"
        class="mb-6 p-4 rounded-xl bg-error/10 border border-error/20"
      >
        <p class="text-error text-sm">{{ serverMessage }}</p>
      </div>

      <form class="space-y-5" novalidate @submit.prevent="handleSubmit">
        <!-- Name -->
        <div>
          <label
            class="block text-sm font-medium text-on-surface mb-1.5"
            for="register-name"
            >Name</label
          >

          <input
            id="register-name"
            v-model="name"
            autocomplete="name"
            class="form-input"
            :class="{ 'input-error': getFieldError('name') }"
            placeholder="John Doe"
            type="text"
            @focus="touched.name = true"
            @input="clearServerError('name')"
          />

          <p v-if="getFieldError('name')" class="field-error">
            {{ getFieldError("name") }}
          </p>
        </div>

        <!-- Email -->
        <div>
          <label
            class="block text-sm font-medium text-on-surface mb-1.5"
            for="register-email"
            >Email</label
          >

          <input
            id="register-email"
            v-model="email"
            autocomplete="email"
            class="form-input"
            :class="{ 'input-error': getFieldError('email') }"
            placeholder="you@example.com"
            type="email"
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
            class="block text-sm font-medium text-on-surface mb-1.5"
            for="register-password"
            >Password</label
          >

          <input
            id="register-password"
            v-model="password"
            autocomplete="new-password"
            class="form-input"
            :class="{ 'input-error': getFieldError('password') }"
            placeholder="••••••••"
            type="password"
            @focus="touched.password = true"
            @input="clearServerError('password')"
          />

          <p v-if="getFieldError('password')" class="field-error">
            {{ getFieldError("password") }}
          </p>
        </div>

        <!-- Submit -->
        <button class="submit-btn w-full" :disabled="isLoading" type="submit">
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
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              fill="currentColor"
            />
          </svg>
          {{ isLoading ? "Creating account..." : "Create Account" }}
        </button>
      </form>

      <!-- Footer -->
      <p class="text-center text-sm text-on-surface-variant mt-6">
        Already have an account?
        <router-link
          class="text-primary hover:underline font-medium"
          to="/login"
          >Sign in</router-link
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
}
</style>
