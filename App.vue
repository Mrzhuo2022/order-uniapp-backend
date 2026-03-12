<script>
	import {
		mapActions,
		mapMutations
	} from 'vuex'
	import config from '@/admin.config.js'
	import { uniAdminCacheKey } from './store/constants.js'
	import uploadFileForExtStorage from "@/js_sdk/ext-storage/uploadFileForExtStorage.js"
	export default {
		created() {
			this.clear = undefined
		},
		methods: {
			...mapMutations('app', ['SET_THEME', 'SET_SIDEBAR_COLLAPSED']),
			...mapActions({
				init: 'app/init'
			}),
			clearPlatform() {
				const keysOfPlatform = uni.getStorageInfoSync().keys.filter(key => key.indexOf('platform') > -1)
				keysOfPlatform.length && keysOfPlatform.forEach(key => uni.removeStorageSync(key))
			}
		},
		onPageNotFound(msg) {
			uni.redirectTo({
				url: config.error.url
			})
		},
		onLaunch: function() {
			if (this.$uniIdPagesStore.store.hasLogin) {
				this.init()
			}

			uni.$on('uni-id-pages-login-success', () => {
				this.init()
			})

			this.SET_THEME(uni.getStorageSync(uniAdminCacheKey.theme) || 'default')
			this.SET_SIDEBAR_COLLAPSED(uni.getStorageSync(uniAdminCacheKey.sidebarCollapsed))

			uploadFileForExtStorage.init({
				provider: "unicloud",
				domain: "cdn.example.com",
				fileID2fileURL: true,
				uploadFileOptions: async (event) => {
					const uniCloudStorageExtCo = uniCloud.importObject("ext-storage-co");
					return await uniCloudStorageExtCo.getUploadFileOptions(event);
				}
			});
		},
		onShow: function() {
			this.clear = setInterval(() => this.clearPlatform(), 15 * 60 * 1000)
		},
		onHide: function() {
			this.clear && clearInterval(this.clear)
		}
	}
</script>

<style lang="scss">
	@import '@/common/uni.css';
	@import '@/common/uni-icons.css';
	@import '@/common/admin-icons.css';
	@import '@/common/theme.scss';
	@import '@/common/panel.scss';
</style>
