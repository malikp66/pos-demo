import { index, prefix, type RouteConfig, route } from '@react-router/dev/routes'

export default [
  route(':locale/api/locales/:ns', 'api/locales/index.ts'),
  route(':locale', 'pages/locale.tsx', [
    ...prefix('auth', [
      route('login', 'pages/auth/login.tsx'),
      route('forgot-password', 'pages/auth/forgot-password.tsx'),
    ]),

    // protected routes (POS Mode)
    route('', 'pages/protected/protected.tsx', [
      route('', 'layouts/mobile-layout.tsx', [
        index('pages/index.tsx'),

        ...prefix('order', [
          route('detail/:id', 'pages/order/detail/index.tsx'),
          route(':slug', 'pages/order/slug.tsx'),
        ]),

        route('about', 'pages/about.tsx'),
        route('contact', 'pages/contact.tsx'),
        route('privacy-policy', 'pages/privacy-policy.tsx'),
        route('terms-of-service', 'pages/terms.tsx'),
        route('faq', 'pages/faq.tsx'),
        route('support', 'pages/support.tsx'),

        route('check-order', 'pages/check-order.tsx'),
        route('price-list', 'pages/list-product-price.tsx'),

        ...prefix('blog', [
          index('pages/blog/index.tsx'),
          route('offers', 'pages/blog/offers/index.tsx'),
          route('offers/:slug', 'pages/blog/offers/detail.tsx'),
          route(':slug', 'pages/blog/detail.tsx'),
        ]),

        route('user', 'pages/protected/user/layout.tsx', [
          index('pages/protected/user/index.tsx'),
          route('profile', 'pages/protected/user/profile.tsx'),
          route('deposit', 'pages/protected/user/deposit/index.tsx'),
          route('orders', 'pages/protected/user/order-history.tsx'),
          route('deposit/history', 'pages/protected/user/deposit/history.tsx'),
          route('deposit/history/:id', 'pages/protected/user/deposit/detail.tsx'),
        ]),

        ...prefix('admin', [
          route('', 'pages/admin/layout.tsx', [
            index('pages/admin/dashboard.tsx'),
            route('topup', 'pages/admin/topup.tsx'),
            route('deposits', 'pages/admin/deposits.tsx'),
            route('orders', 'pages/admin/orders.tsx'),
            route('mutations', 'pages/admin/mutations.tsx'),
            route('users', 'pages/admin/users.tsx'),
            route('users/:id/topup', 'pages/admin/user-topup.tsx'),
          ]),
        ]),
      ]),
    ]),

    route('*', 'pages/not-found.tsx'),
  ]),

  // route("*", "pages/not-found.tsx"),

  //   route("*", "pages/not-found.tsx"),
  // ]),

  // route("*", "pages/not-found.tsx"),
] satisfies RouteConfig
