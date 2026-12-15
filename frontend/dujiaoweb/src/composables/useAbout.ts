import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../stores/app'
import { getLocalizedText } from '../utils/resellerSiteConfig'
import { useFooterConfig } from './useFooterConfig'
import { usePageSeo } from './usePageSeo'

// 三套模板共用后台「关于我们」配置，未填写的部分使用商城说明。
export function useAbout() {
  const { t, locale } = useI18n()
  const appStore = useAppStore()
  const { brandLogo, brandDescription } = useFooterConfig()
  const about = computed(() => appStore.config?.about)
  const localized = (raw: unknown) => raw && typeof raw === 'object'
    ? getLocalizedText(raw as Record<string, unknown>, locale.value)
    : ''

  const heroTitle = computed(() => {
    const site = String(appStore.config?.brand?.site_name || '').trim()
    return localized(about.value?.hero?.title) || (site ? t('about.siteTitle', { site }) : t('about.title'))
  })
  const heroSubtitle = computed(() => localized(about.value?.hero?.subtitle))
  const introductionText = computed(() => localized(about.value?.introduction) || brandDescription.value || t('about.introduction'))
  const servicesTitle = computed(() => localized(about.value?.services?.title) || t('about.ourServices'))
  const serviceItems = computed(() => {
    const items = about.value?.services?.items
    const configured = Array.isArray(items) ? items.map(localized).filter(Boolean) : []
    return configured.length ? configured : [t('about.purchase'), t('about.delivery'), t('about.lookup')]
  })
  const contactTitle = computed(() => localized(about.value?.contact?.title) || t('about.contactUs'))
  const contactText = computed(() => localized(about.value?.contact?.text) || t('about.contactText'))

  usePageSeo({
    title: () => t('nav.about'),
    description: () => introductionText.value,
    canonicalPath: () => '/about',
  })

  onMounted(async () => {
    if (!appStore.config) {
      await appStore.loadConfig()
    }
  })

  return {
    brandLogo,
    heroTitle,
    heroSubtitle,
    introductionText,
    servicesTitle,
    serviceItems,
    contactTitle,
    contactText,
  }
}
