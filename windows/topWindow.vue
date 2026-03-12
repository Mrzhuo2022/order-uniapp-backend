<template>
	<view class="header">
		<!-- #ifdef H5 -->
		<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="position: absolute; width: 0; height: 0">
			<symbol xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" id="icon-bug">
				<path d="M127.88 73.143c0 1.412-.506 2.635-1.518 3.669-1.011 1.033-2.209 1.55-3.592 1.55h-17.887c0 9.296-1.783 17.178-5.35 23.645l16.609 17.044c1.011 1.034 1.517 2.257 1.517 3.67 0 1.412-.506 2.635-1.517 3.668-.958 1.033-2.155 1.55-3.593 1.55-1.438 0-2.635-.517-3.593-1.55l-15.811-16.063a15.49 15.49 0 0 1-1.196 1.06c-.532.434-1.65 1.208-3.353 2.322a50.104 50.104 0 0 1-5.192 2.974c-1.758.87-3.94 1.658-6.546 2.364-2.607.706-5.189 1.06-7.748 1.06V47.044H58.89v73.062c-2.716 0-5.417-.367-8.106-1.102-2.688-.734-5.003-1.631-6.945-2.692a66.769 66.769 0 0 1-5.268-3.179c-1.571-1.057-2.73-1.94-3.476-2.65L33.9 109.34l-14.611 16.877c-1.066 1.14-2.344 1.711-3.833 1.711-1.277 0-2.422-.434-3.434-1.304-1.012-.978-1.557-2.187-1.635-3.627-.079-1.44.333-2.705 1.236-3.794l16.129-18.51c-3.087-6.197-4.63-13.644-4.63-22.342H5.235c-1.383 0-2.58-.517-3.592-1.55S.125 74.545.125 73.132c0-1.412.506-2.635 1.518-3.668 1.012-1.034 2.21-1.55 3.592-1.55h17.887V43.939L9.308 29.833c-1.012-1.033-1.517-2.256-1.517-3.669 0-1.412.505-2.635 1.517-3.668 1.012-1.034 2.21-1.55 3.593-1.55s2.58.516 3.593 1.55l13.813 14.106h67.396l13.814-14.106c1.012-1.034 2.21-1.55 3.592-1.55 1.384 0 2.581.516 3.593 1.55 1.012 1.033 1.518 2.256 1.518 3.668 0 1.413-.506 2.636-1.518 3.67l-13.814 14.105v23.975h17.887c1.383 0 2.58.516 3.593 1.55 1.011 1.033 1.517 2.256 1.517 3.668l-.005.01zM89.552 26.175H38.448c0-7.23 2.489-13.386 7.466-18.469C50.892 2.623 56.92.082 64 .082c7.08 0 13.108 2.541 18.086 7.624 4.977 5.083 7.466 11.24 7.466 18.469z"></path>
			</symbol>
		</svg>
		<!-- #endif -->

		<view class="topbar">
			<view class="topbar__left">
				<view class="topbar__toggle pointer" :title="sidebarToggleLabel" @click="handleSidebarToggle">
					<uni-icons :type="sidebarToggleIcon" size="20" color="#335fa8"></uni-icons>
				</view>

				<view class="topbar__brand pointer" @click="linkTo">
					<image class="topbar__logo" :src="logo" mode="aspectFit"></image>
					<view class="topbar__brand-copy">
						<text class="topbar__brand-title">{{ appName || '点餐后台' }}</text>
						<text class="topbar__brand-sub">点餐管理后台</text>
					</view>
				</view>

				<view v-if="matchLeftWindow" class="topbar__page">
					<text class="topbar__page-label">当前页面</text>
					<text class="topbar__page-title">{{ navigationBarTitleText || '工作台' }}</text>
				</view>
			</view>

			<view class="topbar__right">
				<!-- #ifdef H5 -->
				<view v-if="logs.length" class="topbar__icon-action pointer" @click="showErrorLogs">
					<svg class="svg-icon">
						<use xlink:href="#icon-bug"></use>
					</svg>
					<uni-badge class="debug-badge" :text="logs.length" type="error"></uni-badge>
				</view>
				<!-- #endif -->

				<view class="topbar-anchor" :class="{ 'is-open': themeMenuOpened }">
					<view class="topbar__action" @click="toggleThemeMenu">
						<uni-icons type="color-filled" size="18" color="#5673ad"></uni-icons>
						<text class="topbar__action-text">{{ currentThemeText }}</text>
						<uni-icons class="topbar__caret" type="arrowdown" color="#7a8fb8" size="12"></uni-icons>
					</view>
					<view class="topbar__backdrop" @click="closeAllMenus"></view>
					<view class="topbar__dropdown topbar__dropdown--narrow">
						<view
							v-for="(themeItem, index) in themes"
							:key="themeItem.value || index"
							class="topbar__menu-item"
							:class="{ 'is-active': themeIndex === index }"
							@click="changeTheme(index)"
						>
							<text>{{ themeItem.text }}</text>
						</view>
					</view>
				</view>

				<view class="topbar-anchor" :class="{ 'is-open': langMenuOpened }">
					<view class="topbar__action" @click="toggleLangMenu">
						<view class="admin-icons-lang topbar__lang-icon"></view>
						<text class="topbar__action-text">{{ currentLangText }}</text>
						<uni-icons class="topbar__caret" type="arrowdown" color="#7a8fb8" size="12"></uni-icons>
					</view>
					<view class="topbar__backdrop" @click="closeAllMenus"></view>
					<view class="topbar__dropdown topbar__dropdown--narrow">
						<view
							v-for="(lang, index) in langs"
							:key="lang.lang || index"
							class="topbar__menu-item"
							:class="{ 'is-active': langIndex === index }"
							@click="changeLanguage(index)"
						>
							<text>{{ lang.text }}</text>
						</view>
					</view>
				</view>

				<view class="topbar-anchor" :class="{ 'is-open': popupMenuOpened }">
					<view v-show="displayUserName" class="topbar__user" @click="togglePopupMenu">
						<view class="topbar__avatar">{{ userInitial }}</view>
						<view class="topbar__user-copy">
							<text class="topbar__user-name">{{ displayUserName }}</text>
							<text class="topbar__user-role">管理员</text>
						</view>
						<uni-icons class="topbar__caret" type="arrowdown" color="#7a8fb8" size="12"></uni-icons>
					</view>
					<view class="topbar__backdrop" @click="closeAllMenus"></view>
					<view class="topbar__dropdown">
						<view class="topbar__menu-profile">
							<view class="topbar__avatar topbar__avatar--large">{{ userInitial }}</view>
							<view class="topbar__menu-profile-copy">
								<text class="topbar__menu-profile-name">{{ displayUserName }}</text>
								<text class="topbar__menu-profile-role">已登录账号</text>
							</view>
						</view>
						<view class="topbar__menu-item" @click="changePassword">
							<text>{{ $t('topwindow.text.changePwd') }}</text>
						</view>
						<view class="topbar__menu-item topbar__menu-item--danger" @click="logout">
							<text>{{ $t('topwindow.text.signOut') }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<uni-popup ref="errorLogsPopup" type="center">
			<view class="modal">
				<scroll-view class="modal-content" scroll-y="true">
					<error-log class="error-table" />
				</scroll-view>
			</view>
		</uni-popup>

		<!-- 冗余代码，临时处理 uni-datetime-picker 国际化不生效的问题 -->
		<!-- #ifdef H5 -->
		<uni-datetime-picker type="date" v-show="false"></uni-datetime-picker>
		<!-- #endif -->
	</view>
</template>

<script>
	import { mapState, mapMutations } from 'vuex';

	import errorLog from '@/windows/components/error-log.vue';
	import config from '@/admin.config.js';

	export default {
		components: {
			errorLog
		},
		props: {
			navigationBarTitleText: {
				type: String,
				default: ''
			},
			matchLeftWindow: {
				type: Boolean,
				default: false
			},
			showLeftWindow: {
				type: Boolean,
				default: false
			}
		},
		data() {
			return {
				...config.navBar,
				popupMenuOpened: false,
				themeMenuOpened: false,
				langMenuOpened: false,
				langIndex: 0
			};
		},
		computed: {
			...mapState('app', ['appName', 'theme', 'sidebarCollapsed']),
			...mapState('error', ['logs']),
			userInfo() {
				return this.$uniIdPagesStore.store.userInfo || {};
			},
			displayUserName() {
				return this.userInfo.nickname || this.userInfo.username || this.userInfo.mobile || this.userInfo.email || '';
			},
			userInitial() {
				return (this.displayUserName || '管').slice(0, 1).toUpperCase();
			},
			themeIndex() {
				const index = this.themes.findIndex((item) => item.value === this.theme);
				return index > -1 ? index : 0;
			},
			currentThemeText() {
				return (this.themes[this.themeIndex] && this.themes[this.themeIndex].text) || '主题';
			},
			currentLangText() {
				return (this.langs[this.langIndex] && this.langs[this.langIndex].text) || '语言';
			},
			sidebarToggleIcon() {
				if (!this.matchLeftWindow) {
					return 'bars';
				}
				return this.sidebarCollapsed ? 'bars' : 'left';
			},
			sidebarToggleLabel() {
				if (!this.matchLeftWindow) {
					return this.showLeftWindow ? '隐藏菜单' : '展开菜单';
				}
				return this.sidebarCollapsed ? '展开侧栏' : '收起侧栏';
			}
		},
		mounted() {
			// #ifdef H5
			const locale = uni.getLocale();
			this.syncLangIndex(locale);
			// #endif
		},
		methods: {
			...mapMutations('app', ['SET_THEME', 'TOGGLE_SIDEBAR_COLLAPSED']),
			closeAllMenus() {
				this.popupMenuOpened = false;
				this.themeMenuOpened = false;
				this.langMenuOpened = false;
			},
			toggleMenu(key) {
				const nextValue = !this[key];
				this.closeAllMenus();
				this[key] = nextValue;
			},
			showErrorLogs() {
				this.closeAllMenus();
				this.$refs.errorLogsPopup.open();
			},
			logout() {
				this.closeAllMenus();
				this.$uniIdPagesStore.mutations.logout();
			},
			handleSidebarToggle() {
				this.closeAllMenus();
				if (!this.matchLeftWindow) {
					if (!this.showLeftWindow) {
						uni.showLeftWindow();
					} else {
						uni.hideLeftWindow();
					}
					return;
				}
				this.TOGGLE_SIDEBAR_COLLAPSED();
			},
			togglePopupMenu() {
				this.toggleMenu('popupMenuOpened');
			},
			toggleThemeMenu() {
				this.toggleMenu('themeMenuOpened');
			},
			toggleLangMenu() {
				this.toggleMenu('langMenuOpened');
			},
			changePassword() {
				uni.navigateTo({
					url: '/uni_modules/uni-id-pages/pages/userinfo/change_pwd/change_pwd',
					complete: () => {
						this.closeAllMenus();
					}
				});
			},
			syncLangIndex(locale) {
				const index = this.langs.findIndex((item) => item.lang === locale);
				this.langIndex = index > -1 ? index : 0;
			},
			changeLanguage(index) {
				if (typeof index !== 'number' || index < 0) {
					index = 0;
				}
				const langItem = this.langs[index] || this.langs[0];
				if (!langItem) {
					return;
				}
				if (!this.$i18n) {
					uni.showToast({
						icon: 'error',
						title: '暂不支持',
						duration: 2000
					});
					return;
				}
				this.$i18n.locale = langItem.lang || 'zh-Hans';
				this.langIndex = index;
				uni.setLocale(langItem.lang || 'zh-Hans');
				this.closeAllMenus();
			},
			linkTo() {
				uni.reLaunch({
					url: '/'
				});
			},
			changeTheme(index) {
				const themeItem = this.themes[index] || this.themes[0];
				const theme = (themeItem && themeItem.value) || 'default';
				if (this.theme !== theme) {
					this.SET_THEME(theme);
				}
				this.closeAllMenus();
			}
		}
	};
</script>

<style lang="scss">
	.header {
		height: var(--admin-topbar-height);
		width: 100%;
		box-sizing: border-box;
		border-bottom: 1px solid rgba(140, 161, 202, 0.28);
		background: linear-gradient(120deg, rgba(255, 255, 255, 0.96), rgba(245, 249, 255, 0.9));
		backdrop-filter: blur(12px);
	}

	.topbar {
		height: 100%;
		padding: 0 22px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.topbar__left,
	.topbar__right {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
	}

	.topbar__right {
		justify-content: flex-end;
	}

	.topbar__toggle,
	.topbar__icon-action,
	.topbar__action,
	.topbar__user {
		height: 40px;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 0 12px;
		border-radius: 12px;
		border: 1px solid #d9e3f5;
		background: rgba(255, 255, 255, 0.92);
		box-shadow: 0 8px 18px rgba(33, 61, 120, 0.08);
		transition: all 0.2s ease;
	}

	.topbar__toggle:hover,
	.topbar__icon-action:hover,
	.topbar__action:hover,
	.topbar__user:hover {
		background: #f4f8ff;
		border-color: #bbcff5;
		transform: translateY(-1px);
	}

	.topbar__toggle {
		width: 40px;
		justify-content: center;
		padding: 0;
	}

	.topbar__brand {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
		padding: 6px 10px;
		border-radius: 14px;
		transition: background-color 0.2s ease;
	}

	.topbar__brand:hover {
		background: rgba(238, 244, 255, 0.88);
	}

	.topbar__logo {
		width: 36px;
		height: 36px;
		flex-shrink: 0;
	}

	.topbar__brand-copy,
	.topbar__page,
	.topbar__user-copy,
	.topbar__menu-profile-copy {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.topbar__brand-title {
		font-size: 16px;
		font-weight: 800;
		color: #22314f;
	}

	.topbar__brand-sub,
	.topbar__page-label,
	.topbar__user-role,
	.topbar__menu-profile-role {
		font-size: 11px;
		color: #7a8cae;
	}

	.topbar__page {
		padding-left: 12px;
		border-left: 1px solid rgba(160, 178, 215, 0.44);
	}

	.topbar__page-title,
	.topbar__user-name,
	.topbar__menu-profile-name {
		margin-top: 3px;
		font-size: 14px;
		font-weight: 700;
		color: #2b3b59;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.topbar__icon-action {
		position: relative;
		justify-content: center;
		padding: 0;
		width: 40px;
	}

	.debug-badge {
		position: absolute;
		top: 2px;
		right: 0;
		transform: scale(0.84);
	}

	.topbar__action-text {
		font-size: 13px;
		font-weight: 600;
		color: #4c618c;
	}

	.topbar__lang-icon {
		font-size: 18px;
		color: #5673ad;
	}

	.topbar__avatar {
		width: 28px;
		height: 28px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		border-radius: 50%;
		background: linear-gradient(135deg, #2f6bff, #78a1ff);
		font-size: 13px;
		font-weight: 800;
		color: #fff;
	}

	.topbar__avatar--large {
		width: 40px;
		height: 40px;
		font-size: 16px;
	}

	.topbar__user {
		padding-right: 10px;
	}

	.topbar__user-copy {
		max-width: 160px;
	}

	.topbar__caret {
		margin-top: 1px;
	}

	.topbar-anchor {
		position: relative;
	}

	.topbar__backdrop {
		display: none;
		position: fixed;
		inset: 0;
		background: rgba(255, 255, 255, 0);
		z-index: 998;
	}

	.topbar__dropdown {
		display: none;
		position: absolute;
		top: 48px;
		right: 0;
		min-width: 168px;
		padding: 8px;
		border-radius: 14px;
		border: 1px solid #d8e2f4;
		background: #fff;
		box-shadow: 0 16px 32px rgba(31, 58, 116, 0.18);
		z-index: 999;
	}

	.topbar__dropdown--narrow {
		min-width: 140px;
	}

	.topbar-anchor.is-open .topbar__backdrop,
	.topbar-anchor.is-open .topbar__dropdown {
		display: block;
	}

	.topbar__menu-profile {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 8px 12px;
		margin-bottom: 6px;
		border-bottom: 1px solid #edf2fb;
	}

	.topbar__menu-item {
		padding: 10px 12px;
		border-radius: 10px;
		font-size: 13px;
		font-weight: 600;
		color: #506482;
		cursor: pointer;
		transition: background-color 0.2s ease, color 0.2s ease;
	}

	.topbar__menu-item:hover,
	.topbar__menu-item.is-active {
		background: #eef4ff;
		color: #2f63cf;
	}

	.topbar__menu-item--danger:hover {
		background: #fff1f1;
		color: #dc5353;
	}

	.svg-icon {
		width: 18px;
		height: 18px;
		fill: currentColor;
		color: #6076a5;
	}

	.modal {
		width: 80vw;
		max-width: 1080px;
		height: 72vh;
		border-radius: 18px;
		overflow: hidden;
		background: #fff;
		box-shadow: 0 20px 48px rgba(21, 44, 92, 0.24);
	}

	.modal-content {
		height: 100%;
	}

	@media screen and (max-width: 960px) {
		.topbar__page,
		.topbar__action-text,
		.topbar__user-copy {
			display: none;
		}

		.topbar__action,
		.topbar__user {
			padding: 0 10px;
		}
	}

	@media screen and (max-width: 767px) {
		.topbar {
			padding: 0 14px;
			gap: 10px;
		}

		.topbar__brand {
			padding: 0;
		}

		.topbar__brand-sub,
		.topbar__brand-title {
			display: none;
		}

		.topbar__left,
		.topbar__right {
			gap: 8px;
		}
	}
</style>
