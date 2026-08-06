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
import NotFoundPage from "@/pages/NotFoundPage.vue";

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
    },
    {
      path: "/login",
      component: LoginPage,
    },
    {
      path: "/activate/:activationToken",
      component: ActivationPage,
    },
    {
      path: "/users",
      component: UsersPage,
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
});

export default router;
