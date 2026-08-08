/**
 * router/index.ts
 *
 * Routes for auth pages and protected views
 */

// Composables
import { createRouter, createWebHistory } from "vue-router";
import RegistrationPage from "@/pages/RegistrationPage.vue";
import LoginPage from "@/pages/LoginPage.vue";
import ActivationPage from "@/pages/ActivationPage.vue";
import UsersPage from "@/pages/UsersPage.vue";
import ProfilePage from "@/pages/ProfilePage.vue";
import NotFoundPage from "@/pages/NotFoundPage.vue";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage.vue";
import EmailSentPage from "@/pages/EmailSentPage.vue";
import ResetPasswordPage from "@/pages/ResetPasswordPage.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      redirect: "/login",
    },
    {
      path: "/registration",
      component: RegistrationPage,
      meta: { guestOnly: true },
    },
    {
      path: "/login",
      component: LoginPage,
      meta: { guestOnly: true },
    },
    {
      path: "/activate/:activationToken",
      component: ActivationPage,
    },
    {
      path: "/forgot-password",
      component: ForgotPasswordPage,
      meta: { guestOnly: true },
    },
    {
      path: "/email-sent",
      component: EmailSentPage,
      meta: { guestOnly: true },
    },
    {
      path: "/reset-password/:resetToken",
      component: ResetPasswordPage,
      meta: { guestOnly: true },
    },
    {
      path: "/users",
      component: UsersPage,
      meta: { requiresAuth: true },
    },
    {
      path: "/profile",
      component: ProfilePage,
      meta: { requiresAuth: true },
    },
    {
      path: "/:pathMatch(.*)*",
      component: NotFoundPage,
    },
  ],
});

router.beforeEach((to) => {
  const accessToken = localStorage.getItem("accessToken");

  if (to.meta.requiresAuth && !accessToken) {
    return { path: "/login" };
  }

  if (to.meta.guestOnly && accessToken) {
    return { path: "/users" };
  }
});

export default router;
