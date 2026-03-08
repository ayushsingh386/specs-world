/**
 * Prefetch route chunks on hover/visible links for faster navigation.
 * Import map matching App.tsx lazy() imports.
 */
const routeModules: Record<string, () => Promise<unknown>> = {
  "/": () => import("@/pages/Index"),
  "/products": () => import("@/pages/Products"),
  "/cart": () => import("@/pages/Cart"),
  "/wishlist": () => import("@/pages/Wishlist"),
  "/try-on": () => import("@/pages/VirtualTryOn"),
  "/checkout": () => import("@/pages/Checkout"),
  "/login": () => import("@/pages/Login"),
  "/signup": () => import("@/pages/Signup"),
  "/profile": () => import("@/pages/Profile"),
  "/home-eye-test": () => import("@/pages/HomeEyeTest"),
  "/store-locator": () => import("@/pages/StoreLocator"),
  "/online-eye-test": () => import("@/pages/OnlineEyeTest"),
};

const prefetched = new Set<string>();

export const prefetchRoute = (path: string) => {
  // Normalize path (strip query params)
  const base = path.split("?")[0];
  if (prefetched.has(base)) return;

  const loader = routeModules[base];
  if (loader) {
    prefetched.add(base);
    // Use requestIdleCallback if available, otherwise setTimeout
    const schedule = typeof requestIdleCallback !== "undefined" ? requestIdleCallback : (cb: () => void) => setTimeout(cb, 100);
    schedule(() => loader());
  }
};

/**
 * Prefetch adjacent routes based on current location.
 * Call this in layout/nav components.
 */
export const prefetchAdjacentRoutes = (currentPath: string) => {
  const adjacent: Record<string, string[]> = {
    "/": ["/products", "/cart"],
    "/products": ["/cart", "/wishlist"],
    "/cart": ["/checkout"],
    "/login": ["/signup"],
  };

  const base = currentPath.split("?")[0];
  const routes = adjacent[base] || [];
  routes.forEach(prefetchRoute);
};
