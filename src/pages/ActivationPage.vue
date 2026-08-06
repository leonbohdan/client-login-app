<script lang="ts" setup>
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { authService } from '@/services/authService'

  const route = useRoute()
  const router = useRouter()

  const isLoading = ref(true)
  const isActivated = ref(false)
  const errorMessage = ref('')

  onMounted(async () => {
    const activationToken = route.params.activationToken as string

    if (!activationToken) {
      errorMessage.value = 'Invalid activation link'
      isLoading.value = false
      return
    }

    try {
      await authService.activate(activationToken)
      isActivated.value = true
    } catch (error: any) {
      errorMessage.value = error?.message || 'Activation link has expired'
    } finally {
      isLoading.value = false
    }
  })

  const goToLogin = () => {
    router.push('/login')
  }
</script>

<template>
  <div class="w-full max-w-md mx-auto">
    <div class="glass-card rounded-2xl p-8 text-center">
      <!-- Loading -->
      <template v-if="isLoading">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
          <svg class="animate-spin h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
        <h1 class="text-xl font-bold text-on-background mb-2">Verifying your email...</h1>
        <p class="text-on-surface-variant text-sm">Please wait while we confirm your email address</p>
      </template>

      <!-- Success -->
      <template v-else-if="isActivated">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-success/10 mb-6 animate-bounce-in">
          <svg class="w-8 h-8 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-on-background mb-2">Email Verified!</h1>
        <p class="text-on-surface-variant text-sm mb-8">
          Your email has been successfully verified. You can now sign in to your account.
        </p>
        <button class="submit-btn" @click="goToLogin">
          Go to Sign In
        </button>
      </template>

      <!-- Error -->
      <template v-else>
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-error/10 mb-6 animate-bounce-in">
          <svg class="w-8 h-8 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-on-background mb-2">Verification Failed</h1>
        <p class="text-on-surface-variant text-sm mb-8">
          {{ errorMessage }}
        </p>
        <button class="submit-btn" @click="goToLogin">
          Go to Sign In
        </button>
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

  .submit-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.625rem 1.5rem;
    border-radius: 0.75rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--v0-on-primary);
    background: linear-gradient(135deg, var(--v0-primary), color-mix(in srgb, var(--v0-primary) 80%, var(--v0-info)));
    border: none;
    transition: all 0.2s ease;
    box-shadow: 0 2px 8px color-mix(in srgb, var(--v0-primary) 30%, transparent);
  }

  .submit-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px color-mix(in srgb, var(--v0-primary) 40%, transparent);
  }

  .submit-btn:active {
    transform: translateY(0);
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
</style>
