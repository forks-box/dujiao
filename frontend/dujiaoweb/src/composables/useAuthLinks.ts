import { computed, inject, ref, type InjectionKey, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { normalizeGoogleRedirectReturnPath } from '@/utils/googleRedirect'

export const authEmailKey: InjectionKey<Ref<string>> = Symbol('authEmail')

// 只在认证页之间传递邀请码和站内返回路径，避免重放第三方登录参数。
export function useAuthLinks(inviteCode?: Ref<string>) {
  const route = useRoute()
  const returnPath = computed(() => normalizeGoogleRedirectReturnPath(route.query.redirect))
  const query = computed(() => {
    const invite = inviteCode?.value ?? route.query.invite
    return {
      invite: typeof invite === 'string' && invite ? invite : undefined,
      redirect: route.query.redirect ? returnPath.value : undefined,
    }
  })

  return {
    email: inject(authEmailKey, ref('')),
    returnPath,
    loginLink: computed(() => ({ path: '/auth/login', query: query.value })),
    registerLink: computed(() => ({ path: '/auth/register', query: query.value })),
    forgotLink: computed(() => ({ path: '/auth/forgot', query: query.value })),
  }
}
