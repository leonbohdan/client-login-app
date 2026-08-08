<script lang="ts" setup>
  import { useRouter } from 'vue-router'

  const router = useRouter()

  const goBack = () => {
    router.push('/login')
  }
</script>

<template>
  <div class="w-full max-w-md mx-auto text-center">
    <div class="glass-card rounded-2xl p-8">
      <div class="text-8xl font-bold text-primary/20 mb-4 select-none animate-float">404</div>

      <h1 class="text-2xl font-bold text-on-background mb-2">Page Not Found</h1>
      <p class="text-on-surface-variant text-sm mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>

      <button class="submit-btn" @click="goBack">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Go to Sign In
      </button>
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

  .animate-float {
    animation: float 3s ease-in-out infinite;
  }

  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-8px); }
  }
</style>
