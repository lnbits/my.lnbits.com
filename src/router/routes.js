const routes = [
  {
    path: '/',
    component: () => import('layouts/AccountLayout.vue'),
    children: [
      {path: '', component: () => import('pages/Instances.vue')},
      {
        path: '/instances',
        component: () => import('pages/Instances.vue'),
        props: route => ({
          plan: route.query.plan,
          tier: route.query.tier,
          billing: route.query.billing,
          funding: route.query.funding,
          image: route.query.image
        })
      },
      process.env.ENABLE_RELAYS
        ? {path: '/relays', component: () => import('pages/Relays.vue')}
        : {path: '/relays', redirect: '/instances'},
      {path: '/activity', component: () => import('pages/Activity.vue')},
      {path: '/subscriptions', component: () => import('pages/Subscriptions.vue')},
      {path: '/payments', component: () => import('pages/Payments.vue')},
      {path: '/pricing', component: () => import('pages/Pricing.vue')},
      {path: '/terms-of-service', component: () => import('pages/TermsOfService.vue')},

      // Not completed yet
      // {path: '/Taskboard', component: () => import('pages/TaskBoard.vue')},
    ]
  },

  {
    path: '/login',
    component: () => import('pages/Login.vue')
  },
  {
    path: '/forgot-password',
    component: () => import('pages/ForgotPassword.vue')
  },
  {
    path: '/reset-password',
    component: () => import('pages/ResetPassword.vue')
  },
  {
    path: '/payment-confirmation',
    component: () => import('pages/PaymentConfirmation.vue')
  },
  {
    path: '/paid',
    component: () => import('pages/PaymentSuccess.vue')
  },
  {
    path: '/confirm',
    component: () => import('pages/Confirmation.vue')
  },
  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/Error404.vue')
  }
]

export default routes
