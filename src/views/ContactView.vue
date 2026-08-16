<script setup>
import { computed, reactive, ref } from 'vue';
import { useSeoMeta } from '@unhead/vue';

useSeoMeta({
  title: 'chh_notes 技術筆記｜聯絡我',
  description: '發現文章有錯誤，或有想看的技術主題？歡迎透過下方表單告訴我。',
});

// 端點網址一律讀環境變數，不寫死在程式碼裡（見 .env.production 的 VITE_CONTACT_ENDPOINT）。
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';
const endpointConfigured = computed(() => CONTACT_ENDPOINT.trim().length > 0);

const form = reactive({
  name: '',
  email: '',
  message: '',
  // honeypot：一般使用者看不到、也不會被鍵盤 Tab 到或自動填入，
  // 機器人若填了這欄，後端會判定為垃圾訊息並靜默丟棄。
  website: '',
});

const status = ref('idle'); // idle | submitting | success | error
const isSubmitting = computed(() => status.value === 'submitting');

async function handleSubmit() {
  if (!endpointConfigured.value || isSubmitting.value) return;

  status.value = 'submitting';

  try {
    // body 必須用 FormData，不能改成 JSON：Google Apps Script 不處理
    // application/json 觸發的跨來源預檢請求（preflight），改 JSON 會直接送失敗。
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('email', form.email);
    formData.append('message', form.message);
    formData.append('website', form.website);

    const res = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    status.value = 'success';
    form.name = '';
    form.email = '';
    form.message = '';
    form.website = '';
  } catch {
    status.value = 'error';
  }
}
</script>

<template>
  <main class="max-w-2xl mx-auto px-4 py-12">
    <h1 class="text-3xl md:text-4xl font-bold font-serif text-ink mb-3">聯絡我</h1>
    <p class="text-muted-text mb-8">
      發現文章內容有誤，或有想看的技術主題想建議？歡迎透過下方表單留言，我會盡快回覆。
    </p>

    <div
      v-if="!endpointConfigured"
      class="mb-6 rounded-md border border-sand/60 bg-surface px-4 py-3 text-sm text-muted-text"
      role="alert"
    >
      表單端點尚未設定，目前無法送出訊息，請稍後再試。
    </div>

    <form
      class="space-y-5"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <div>
        <label for="contact-name" class="block text-sm font-medium text-ink mb-1">暱稱</label>
        <input
          id="contact-name"
          v-model="form.name"
          type="text"
          name="name"
          required
          autocomplete="name"
          :disabled="!endpointConfigured || isSubmitting"
          class="w-full rounded border border-sand bg-surface px-3 py-2 text-sm text-ink shadow-sm focus:border-primary focus:outline-none disabled:opacity-60"
        />
      </div>

      <div>
        <label for="contact-email" class="block text-sm font-medium text-ink mb-1">電子郵件</label>
        <input
          id="contact-email"
          v-model="form.email"
          type="email"
          name="email"
          required
          autocomplete="email"
          :disabled="!endpointConfigured || isSubmitting"
          class="w-full rounded border border-sand bg-surface px-3 py-2 text-sm text-ink shadow-sm focus:border-primary focus:outline-none disabled:opacity-60"
        />
      </div>

      <div>
        <label for="contact-message" class="block text-sm font-medium text-ink mb-1">建議內容</label>
        <textarea
          id="contact-message"
          v-model="form.message"
          name="message"
          rows="6"
          required
          :disabled="!endpointConfigured || isSubmitting"
          class="w-full rounded border border-sand bg-surface px-3 py-2 text-sm text-ink shadow-sm focus:border-primary focus:outline-none disabled:opacity-60"
        ></textarea>
      </div>

      <!-- Honeypot：一般使用者不會看到、不會被 Tab 鍵移入、不會被瀏覽器自動填入。
           用 CSS 移出畫面外而非 type="hidden"，因為部分機器人只跳過 hidden 欄位。 -->
      <div
        class="absolute -left-[9999px] top-auto w-px h-px overflow-hidden"
        aria-hidden="true"
      >
        <label for="contact-website">網站</label>
        <input
          id="contact-website"
          v-model="form.website"
          type="text"
          name="website"
          tabindex="-1"
          autocomplete="off"
        />
      </div>

      <button
        type="submit"
        :disabled="!endpointConfigured || isSubmitting"
        class="inline-flex items-center rounded bg-primary px-5 py-2.5 text-sm font-semibold text-paper shadow-sm transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {{ isSubmitting ? '送出中…' : '送出建議' }}
      </button>

      <p v-if="status === 'success'" class="text-sm text-primary" role="status">
        已收到您的建議，謝謝！
      </p>
      <p v-if="status === 'error'" class="text-sm text-danger" role="alert">
        送出失敗，請稍後再試一次；若持續失敗，歡迎改用其他管道聯絡。
      </p>
    </form>
  </main>
</template>
