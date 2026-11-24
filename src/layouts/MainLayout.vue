<template>
  <q-layout view="hHh Lpr lFf" class="app-shell">
    <q-header style="color: inherit">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          @click="toggleLeftDrawer"
          icon="menu"
          aria-label="Menu"
        />
        <q-toolbar-title>
          <span class="text-subtitle1 text-italic text-weight-light">my</span>
          <span class="q-ml-xs text-weight-bold">Bits</span>
        </q-toolbar-title>
        <div class="q-mr-md">
          <q-icon name="light_mode" size="xs" />
          <q-toggle
            v-model="darkMode"
            @update:model-value="toggleDarkMode"
            :icon="darkMode ? 'light_mode' : 'dark_mode'"
            color="primary"
          ></q-toggle>
          <q-icon name="dark_mode" size="xs" />
        </div>
        <q-btn-dropdown icon="account_circle" flat>
          <q-list>
            <q-item>
              <q-item-section>
                <q-item-label>
                  {{ email }}
                </q-item-label>
              </q-item-section>
            </q-item>
            <q-separator />
            <q-item clickable @click="logout()">
              <q-item-section>
                <q-item-label>Logout</q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-icon name="logout" />
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list class="app-navigation q-pa-sm q-mt-md">
        <q-item role="link" to="/instances" active-class="text-primary">
          <q-item-section avatar>
            <q-icon name="table_chart" />
          </q-item-section>
          <q-item-section>
            <q-item-label>LNbits Instances</q-item-label>
          </q-item-section>
        </q-item>
        <q-item
          role="link"
          :to="relaysEnabled ? '/relays' : undefined"
          :aria-disabled="relaysEnabled ? undefined : 'true'"
          :clickable="!relaysEnabled"
          :style="relaysEnabled ? undefined : {cursor: 'not-allowed'}"
          :class="{'text-grey': !relaysEnabled}"
          active-class="text-primary"
        >
          <q-item-section avatar>
            <q-icon name="hub" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Nostr &amp; Iroh Relays</q-item-label>
            <q-item-label v-if="!relaysEnabled" caption>Coming soon</q-item-label>
          </q-item-section>
          <q-tooltip v-if="!relaysEnabled">Coming soon</q-tooltip>
        </q-item>
        <q-item role="link" to="/payments" active-class="text-primary">
          <q-item-section avatar>
            <q-icon name="payment" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Payments</q-item-label>
          </q-item-section>
        </q-item>
        <q-item role="link" to="/subscriptions" active-class="text-primary">
          <q-item-section avatar>
            <q-icon name="subscriptions" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Subscriptions</q-item-label>
          </q-item-section>
        </q-item>

        <q-item role="link" to="/activity" active-class="text-primary">
          <q-item-section avatar>
            <q-icon name="manage_history" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Activity</q-item-label>
          </q-item-section>
        </q-item>

        <q-item role="link" to="/terms-of-service" active-class="text-primary">
          <q-item-section avatar>
            <q-icon name="description" />
          </q-item-section>
          <q-item-section>
            <q-item-label>Terms of Service</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container class="app-shell__page-container">
      <router-view />
    </q-page-container>
  </q-layout>
  <chat-card v-if="!q.screen.lt.sm" />
</template>
<script>
import EssentialLink from 'components/EssentialLink.vue'
import ChatCard from 'src/components/cards/ChatCard.vue'

import {defineComponent, ref} from 'vue'
import {useQuasar} from 'quasar'
import {saas} from 'boot/saas'

export default defineComponent({
  name: 'MainLayout',

  components: {
    EssentialLink,
    ChatCard
  },
  data() {
    return {
      showFeatureFlag: false,
      toggleDarkMode: () => {
        this.q.dark.toggle()
        localStorage.setItem('darkMode', this.q.dark.isActive)
      },
      darkMode: false
    }
  },

  setup() {
    const $q = useQuasar()
    const leftDrawerOpen = ref(false)

    return {
      q: $q,
      relaysEnabled: process.env.ENABLE_RELAYS,
      leftDrawerOpen,
      toggleLeftDrawer() {
        leftDrawerOpen.value = !leftDrawerOpen.value
      }
    }
  },
  computed: {
    email: function () {
      return saas.email
    }
  },
  watch: {
    '$route.path': {
      immediate: true,
      handler(path) {
        document.body.classList.add('backend-ui')
        document.body.classList.toggle('relay-theme', path === '/relays')
      }
    }
  },
  beforeUnmount() {
    document.body.classList.remove('backend-ui', 'relay-theme')
  },
  methods: {
    logout: async function () {
      try {
        await saas.logout()
        this.q.notify({
          message: 'Logged out!',
          color: 'positive'
        })
        setTimeout(() => (window.location.href = '/login'), 500)
      } catch (error) {
        this.q.notify({
          message: 'Failed to logout!',
          caption: saas.mapErrorToString(error),
          color: 'negative',
          icon: 'warning'
        })
      }
    },
    isLinkActive(link) {
      return this.$route.path === link
    }
  },
  async created() {
    const storedDarkMode = localStorage.getItem('darkMode')
    this.darkMode = storedDarkMode === null ? true : storedDarkMode === 'true'
    this.q.dark.set(this.darkMode)
    if (this.$route.path === '/') {
      this.$router.replace('/instances').catch(() => {
        // Ignore errors
      })
    }
    try {
      // temporary feature flag for alan
      this.showFeatureFlag = saas.isTestingMode()
    } catch (error) {
      console.warn(error)
    } finally {
      this.inProgress = false
      if (this.plan) {
        this.planDialog.plan = this.plan
        this.planDialog.show = true
        // remove query params from URL
        this.$router.replace({query: null}).catch(() => {
          // Ignore errors
        })
      }
    }
  }
})
</script>

<style>
/* FONT AWESOME GENERIC BEAT */
.fa-beat {
  animation: fa-beat 5s ease infinite;
}

@keyframes fa-beat {
  0% {
    transform: scale(1);
  }
  5% {
    transform: scale(1.25);
  }
  20% {
    transform: scale(1);
  }
  30% {
    transform: scale(1);
  }
  35% {
    transform: scale(1.25);
  }
  50% {
    transform: scale(1);
  }
  55% {
    transform: scale(1.25);
  }
  70% {
    transform: scale(1);
  }
}
</style>
