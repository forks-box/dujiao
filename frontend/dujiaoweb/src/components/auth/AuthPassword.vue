<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Eye, EyeOff } from 'lucide-vue-next'
import FormField from '@/components/FormField.vue'
import { Input } from '@/components/ui/input'

const { t } = useI18n()
const password = defineModel<string>({ required: true })
const visible = ref(false)
const capsLock = ref(false)
const strengths = ['weak', 'medium', 'strong']

defineProps<{
  label: string
  placeholder: string
  autocomplete: 'current-password' | 'new-password'
  error?: string
  strength?: 'weak' | 'medium' | 'strong'
}>()
defineEmits<{ blur: [] }>()

function checkCapsLock(event: KeyboardEvent) {
  capsLock.value = event.getModifierState('CapsLock')
}
</script>

<template>
  <FormField :label="label" :error="error" :hint="capsLock ? t('auth.common.capsLock') : undefined">
    <template #default="{ id, hasError, describedBy }">
      <div class="relative">
        <Input
          :id="id" v-model="password" :type="visible ? 'text' : 'password'" :autocomplete="autocomplete"
          name="password" required class="pr-12" :placeholder="placeholder" :aria-invalid="hasError"
          :aria-describedby="describedBy" autocapitalize="none" :spellcheck="false"
          @keydown="checkCapsLock" @keyup="checkCapsLock" @blur="capsLock = false; $emit('blur')"
        />
        <button type="button" class="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-muted-foreground hover:text-primary"
          :aria-label="t(visible ? 'auth.common.hidePassword' : 'auth.common.showPassword')"
          @mousedown.prevent @click="visible = !visible">
          <EyeOff v-if="visible" class="size-[18px]" aria-hidden="true" />
          <Eye v-else class="size-[18px]" aria-hidden="true" />
        </button>
      </div>
      <div v-if="password && strength && !hasError" class="mt-2 flex items-center gap-2 text-xs text-muted-foreground" role="status">
        <div class="flex flex-1 gap-1.5" aria-hidden="true">
          <span v-for="(level, i) in strengths" :key="level" class="h-1 flex-1 rounded-full transition-colors"
            :class="i > strengths.indexOf(strength) ? 'bg-secondary' :
              strength === 'weak' ? 'bg-orange-500' : strength === 'medium' ? 'bg-amber-400' : 'bg-primary'" />
        </div>
        {{ t('auth.common.strength', { level: t('formValidation.passwordStrength.' + strength) }) }}
      </div>
    </template>
  </FormField>
</template>
