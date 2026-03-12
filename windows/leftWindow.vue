<template>
	<view class="sidebar-shell" :class="{ 'sidebar-shell--hidden': sidebarCollapsed }">
		<view class="sidebar-shell__head">
			<text class="sidebar-shell__title">业务导航</text>
		</view>

		<scroll-view class="sidebar-shell__scroll" scroll-y="true">
			<view class="sidebar-shell__menu">
				<uni-data-menu
					ref="menu"
					:value="currentMenu"
					:staticMenu="staticMenu"
					collection="opendb-admin-menus"
					:page-size="500"
					:field="field"
					where="enable==true"
					orderby="sort asc"
					active-text-color="#2f6bff"
					@select="select"
				></uni-data-menu>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { mapActions, mapState } from 'vuex';
	import config from '@/admin.config.js';

	export default {
		data() {
			return {
				...config.sideBar,
				field: 'url as value, name as text, menu_id, parent_id, sort, icon, permission',
				currentMenu: '/'
			};
		},
		computed: {
			...mapState('app', ['sidebarCollapsed']),
			userInfo() {
				return this.$uniIdPagesStore.store.userInfo;
			}
		},
		watch: {
			// #ifdef H5
			$route: {
				immediate: true,
				handler(newRoute) {
					const path = newRoute && newRoute.fullPath;
					if (path) {
						this.currentMenu = this.splitFullPath(path);
					}
				}
			},
			// #endif
			userInfo(newVal) {
				if (newVal) {
					this.$nextTick(() => {
						this.$refs.menu && this.$refs.menu.load();
					});
				}
			}
		},
		methods: {
			...mapActions({
				setRoutes: 'app/setRoutes'
			}),
			select(e, routes) {
				this.clickMenuItem(this.normalizeMenuUrl(e.value || config.index.url));
				this.setRoutes(routes);
				// #ifdef H5
				// #ifdef VUE3
				uni.hideLeftWindow();
				// #endif
				// #endif
			},
			normalizeMenuUrl(url) {
				if (!url) {
					return config.index.url;
				}
				if (url.indexOf('http') === 0) {
					return url;
				}
				return url[0] === '/' ? url : `/${url}`;
			},
			clickMenuItem(url) {
				// #ifdef H5
				if (url.indexOf('http') === 0) {
					return window.open(url);
				}
				// #endif

				// #ifndef H5
				if (url === '/') {
					url = config.index.url;
				}
				// #endif

				uni.redirectTo({
					url,
					fail: () => {
						uni.showModal({
							title: '提示',
							content: `页面 ${url} 跳转失败`,
							showCancel: false
						});
					}
				});
			},
			splitFullPath(path) {
				return (path || '/').split('?')[0];
			}
		}
	};
</script>

<style lang="scss">
	.sidebar-shell {
		position: fixed;
		width: var(--admin-sidebar-width);
		height: calc(100vh - var(--top-window-height));
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		padding: 14px 12px 16px;
		border-right: 1px solid rgba(137, 159, 204, 0.24);
		background: linear-gradient(180deg, rgba(252, 253, 255, 0.98), rgba(241, 246, 255, 0.92));
		backdrop-filter: blur(12px);
		transition: width 0.22s ease, padding 0.22s ease;
	}

	.sidebar-shell__head {
		padding: 6px 4px 14px;
	}

	.sidebar-shell__title {
		font-size: 16px;
		font-weight: 800;
		color: #334768;
		letter-spacing: 0.02em;
	}

	.sidebar-shell__scroll {
		flex: 1;
		min-height: 0;
	}

	.sidebar-shell__menu {
		padding: 8px;
		border-radius: 16px;
		border: 1px solid rgba(138, 160, 205, 0.22);
		background: rgba(255, 255, 255, 0.78);
		box-shadow: 0 10px 24px rgba(31, 58, 116, 0.08);
	}

	.sidebar-shell__menu .uni-nav-menu {
		width: 100%;
		padding: 0;
		background: transparent !important;
	}

	.sidebar-shell .uni-menu-item,
	.sidebar-shell .uni-sub-menu__title {
		margin: 4px 0;
	}

	.sidebar-shell--hidden {
		display: none;
	}

	/* #ifdef H5 */
	.sidebar-shell__scroll::-webkit-scrollbar {
		display: none;
	}
	/* #endif */
</style>
