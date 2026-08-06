<script lang="ts" setup>
// Static confirmation page shown after requesting a password reset
</script>

<template>
  <div class="w-full max-w-md mx-auto">
    <div class="glass-card rounded-2xl p-8 text-center">
      <!-- Icon -->
      <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6 animate-bounce-in">
        <svg class="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      </div>

      <h1 class="text-2xl font-bold text-on-background mb-2">Check Your Email</h1>
      <p class="text-on-surface-variant text-sm mb-2">
        We've sent a password reset link to your email address.
      </p>
      <p class="text-on-surface-variant text-sm mb-8">
        Please check your inbox and follow the instructions in the email.
      </p>

      <!-- Hint box -->
      <div class="hint-box rounded-xl p-4 mb-8 text-left">
        <p class="text-xs text-on-surface-variant leading-relaxed">
          <span class="font-medium text-on-surface">Didn't receive the email?</span><br />
          Check your spam folder or make sure you entered the correct email address.
        </p>
      </div>

      <router-link to="/login" class="submit-btn inline-flex">
        Back to Sign In
      </router-link>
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

.hint-box {
  background: color-mix(in srgb, var(--v0-surface-tint) 40%, transparent);
  border: 1px solid color-mix(in srgb, var(--v0-divider) 30%, transparent);
}

.submit-btn {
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
  text-decoration: none;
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
  from { opacity: 0; transform: scale(0.3); }
  to { opacity: 1; transform: scale(1); }
}
</style>
