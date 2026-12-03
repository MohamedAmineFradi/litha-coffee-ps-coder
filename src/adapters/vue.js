// Vue 3 adapter. Usage: <LithaLoaderVue :open="loading" :progress="pct" drink="cappuccino" @ready="..." />
import { defineComponent, h, ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { registerLithaLoader } from 'litha-coffee-ps-coder';

registerLithaLoader();

export const LithaLoaderVue = defineComponent({
  name: 'LithaLoaderVue',
  props: {
    open: { type: Boolean, default: false },
    progress: { type: Number, default: undefined },
    drink: { type: String, default: undefined },
    messages: { type: Array, default: undefined },
    readyMessage: { type: String, default: undefined },
    colors: { type: Object, default: undefined },
    sound: { type: Boolean, default: undefined },
    volume: { type: Number, default: undefined },
    delay: { type: Number, default: undefined },
  },
  emits: ['ready', 'close'],
  setup(props, { emit }) {
    const el = ref(null);
    const configure = () => el.value?.configure({
      drink: props.drink, messages: props.messages, readyMessage: props.readyMessage,
      colors: props.colors, sound: props.sound, volume: props.volume, delay: props.delay,
    });
    const onReady = (e) => emit('ready', e);
    const onClose = (e) => emit('close', e);

    onMounted(() => {
      configure();
      el.value.addEventListener('litha-ready', onReady);
      el.value.addEventListener('litha-close', onClose);
      if (props.progress != null) el.value.setProgress(props.progress);
      if (props.open) el.value.start();
    });
    onBeforeUnmount(() => {
      el.value?.removeEventListener('litha-ready', onReady);
      el.value?.removeEventListener('litha-close', onClose);
    });

    watch(() => [props.drink, props.messages, props.readyMessage, props.colors, props.sound, props.volume, props.delay], configure, { deep: true });
    watch(() => props.progress, (p) => { if (p != null) el.value?.setProgress(p); });
    watch(() => props.open, (o) => (o ? el.value?.start() : el.value?.stop()));

    return () => h('litha-loader', { ref: el });
  },
});

export default LithaLoaderVue;
