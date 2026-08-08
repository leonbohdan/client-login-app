<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { authService, type User } from "@/services/authService";

const router = useRouter();

const users = ref<User[]>([]);
const isLoading = ref(true);
const errorMessage = ref("");

onMounted(async () => {
  try {
    users.value = await authService.getUsers();
  } catch (error: any) {
    errorMessage.value = error?.message || "Failed to load users";
  } finally {
    isLoading.value = false;
  }
});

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
  <div class="w-full max-w-2xl mx-auto">
    <!-- Header -->
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-on-background">Users</h1>
        <p class="text-on-surface-variant text-sm mt-1">Verified users list</p>
      </div>

      <div class="flex items-center gap-2">
        <router-link to="/profile" class="nav-btn">
          <svg
            class="w-4 h-4 mr-2"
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
          Profile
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
    <div v-if="isLoading" class="glass-card rounded-2xl p-12 text-center">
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

      <p class="text-on-surface-variant text-sm">Loading users...</p>
    </div>

    <!-- Error -->
    <div
      v-else-if="errorMessage"
      class="glass-card rounded-2xl p-8 text-center"
    >
      <div
        class="inline-flex items-center justify-center w-14 h-14 rounded-full bg-error/10 mb-4"
      >
        <svg
          class="w-7 h-7 text-error"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
          />
        </svg>
      </div>

      <p class="text-error text-sm">{{ errorMessage }}</p>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="users.length === 0"
      class="glass-card rounded-2xl p-12 text-center"
    >
      <div
        class="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4"
      >
        <svg
          class="w-7 h-7 text-primary"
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
      </div>

      <p class="text-on-surface-variant">No verified users yet</p>
    </div>

    <!-- Users List -->
    <div v-else class="space-y-3">
      <div
        v-for="user in users"
        :key="user.id"
        class="user-card glass-card rounded-xl p-4 flex items-center gap-4"
      >
        <div
          class="user-avatar flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
        >
          {{ user.name.charAt(0).toUpperCase() }}
        </div>

        <div class="min-w-0 flex-1">
          <p class="font-medium text-on-surface truncate">{{ user.name }}</p>
          <p class="text-sm text-on-surface-variant truncate">
            {{ user.email }}
          </p>
        </div>

        <div class="flex-shrink-0">
          <span
            :class="[
              'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
              user.activationToken
                ? 'bg-error/10 text-error'
                : 'bg-success/10 text-success',
            ]"
          >
            {{ user.activationToken ? "Not Verified" : "Verified" }}
          </span>
        </div>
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

.user-card {
  transition: all 0.2s ease;
}

.user-card:hover {
  transform: translateY(-1px);
  box-shadow:
    0 8px 16px -4px rgb(0 0 0 / 0.15),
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
}

.nav-btn {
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
</style>
