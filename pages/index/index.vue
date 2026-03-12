<template>
	<view class="fix-top-window admin-shell">
		<view class="uni-header admin-page-head dashboard-head">
			<view class="admin-page-head__copy">
				<text class="admin-page-head__eyebrow">Operations</text>
				<text class="admin-page-head__title">运营概览</text>
				<text class="admin-page-head__desc">聚焦今日订单、营收、桌码状态和处理进度，帮助门店快速响应高峰时段。</text>
			</view>
			<view class="admin-page-head__actions">
				<view class="admin-chip admin-chip--soft">今日 {{ todayText }}</view>
				<view class="admin-chip admin-chip--brand">更新于 {{ lastUpdatedText }}</view>
				<button class="uni-button" type="primary" size="mini" :disabled="loading" @click="loadDashboard">刷新看板</button>
			</view>
		</view>

		<view class="uni-container">
			<uni-notice-bar
				v-if="showdbInit"
				showGetMore
				showIcon
				class="mb-m pointer"
				text="检测到未初始化后台菜单数据，请先执行 uniCloud/database 的初始化。"
				background-color="#fff4f4"
				color="#df3f48"
			/>

			<view class="admin-panel hero-panel">
				<view class="admin-panel__body hero-panel__body">
					<view class="hero-panel__main">
						<text class="hero-panel__eyebrow">Dining Command Center</text>
						<text class="hero-panel__title">餐厅运营看板</text>
						<text class="hero-panel__desc">以订单为中心查看门店当天节奏，优先处理待接单和桌码异常，避免高峰期堆积。</text>
						<view class="hero-panel__meta">
							<text class="hero-panel__note">已完成 {{ dashboardStats.completedOrders }} 单</text>
							<text class="hero-panel__divider"></text>
							<text class="hero-panel__note">已取消 {{ dashboardStats.canceledOrders }} 单</text>
						</view>
					</view>
					<view class="hero-panel__aside">
						<text class="hero-panel__date">{{ todayText }}</text>
						<text class="hero-panel__sub">建议高峰时段保持 3-5 分钟刷新</text>
					</view>
				</view>
			</view>

			<view class="admin-metric-grid dashboard-metrics">
				<view v-for="item in metricCards" :key="item.key" class="admin-metric-card metric-card" :class="`metric-card--${item.key}`">
					<text class="admin-metric-card__label">{{ item.label }}</text>
					<text class="admin-metric-card__value">{{ item.value }}</text>
					<text class="metric-card__hint">{{ item.hint }}</text>
				</view>
			</view>

			<view class="dashboard-row">
				<view class="admin-panel admin-panel--soft">
					<view class="admin-panel__body">
						<view class="admin-section-title">
							<text class="admin-section-title__text">订单状态分布</text>
							<text class="admin-section-title__meta">{{ dashboardStats.totalOrders }} 单</text>
						</view>
						<view class="status-list">
							<view v-for="item in statusDistribution" :key="item.status" class="status-list__item">
								<view class="status-list__head">
									<view class="status-list__label">
										<text class="status-list__dot" :style="{ backgroundColor: item.color }"></text>
										<text>{{ item.label }}</text>
									</view>
									<text class="status-list__count">{{ item.count }} 单</text>
								</view>
								<view class="status-list__track">
									<view class="status-list__fill" :style="{ width: `${item.percent}%`, backgroundColor: item.color }"></view>
								</view>
							</view>
						</view>
					</view>
				</view>

				<view class="admin-panel admin-panel--soft">
					<view class="admin-panel__body">
						<view class="admin-section-title">
							<text class="admin-section-title__text">快捷操作</text>
							<text class="admin-section-title__meta">常用入口</text>
						</view>
						<view class="action-grid">
							<view v-for="item in quickActions" :key="item.title" class="action-grid__item" @click="navigateTo(item.url)">
								<view class="action-grid__icon" :style="{ background: item.gradient }">
									<text>{{ item.icon }}</text>
								</view>
								<view class="action-grid__body">
									<text class="action-grid__title">{{ item.title }}</text>
									<text class="action-grid__desc">{{ item.desc }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>

			<view class="admin-panel admin-panel--soft recent-panel">
				<view class="admin-panel__body">
					<view class="admin-section-title">
						<text class="admin-section-title__text">最近订单</text>
						<text class="admin-section-title__meta pointer" @click="navigateTo('/pages/order/list')">查看全部</text>
					</view>
					<view class="admin-table-shell">
						<uni-table :loading="loading" border stripe emptyText="暂无订单数据">
							<uni-tr>
								<uni-th align="center">订单编号</uni-th>
								<uni-th align="center">类型</uni-th>
								<uni-th align="center">桌号</uni-th>
								<uni-th align="center">金额</uni-th>
								<uni-th align="center">状态</uni-th>
								<uni-th align="center">下单时间</uni-th>
								<uni-th align="center">操作</uni-th>
							</uni-tr>
							<uni-tr v-for="item in recentOrders" :key="item._id">
								<uni-td align="center">
									<text class="order-no">{{ item.order_no }}</text>
								</uni-td>
								<uni-td align="center">
									<view class="admin-type" :class="`admin-type--${getOrderTypeMeta(item.order_type).key}`">
										{{ getOrderTypeText(item.order_type) }}
									</view>
								</uni-td>
								<uni-td align="center">
									<text v-if="item.table_no" class="table-no">{{ item.table_no }}号桌</text>
									<text v-else class="no-data">-</text>
								</uni-td>
								<uni-td align="center">
									<text class="price-text">￥{{ formatPrice(item.total_price) }}</text>
								</uni-td>
								<uni-td align="center">
									<view class="admin-status" :class="`admin-status--${getOrderStatusMeta(item.status).key}`">
										{{ getOrderStatusText(item.status) }}
									</view>
								</uni-td>
								<uni-td align="center">
									<uni-dateformat :threshold="[0, 0]" :date="item.create_date"></uni-dateformat>
								</uni-td>
								<uni-td align="center">
									<button class="uni-button" size="mini" type="default" @click="viewDetail(item._id)">详情</button>
								</uni-td>
							</uni-tr>
						</uni-table>
					</view>
				</view>
			</view>
		</view>

		<!-- #ifndef H5 -->
		<fix-window />
		<!-- #endif -->
	</view>
</template>

<script>
	import {
		buildDashboardStats,
		buildOrderStatusDistribution,
		formatPrice,
		getOrderStatusMeta,
		getOrderStatusText,
		getOrderTypeMeta,
		getOrderTypeText
	} from '@/common/admin.js';

	const db = uniCloud.database();

	export default {
		data() {
			return {
				loading: false,
				showdbInit: false,
				lastUpdatedAt: 0,
				tableCount: 0,
				todayOrders: [],
				recentOrders: [],
				quickActions: [
					{ title: '订单管理', desc: '处理接单与履约', url: '/pages/order/list', icon: '订', gradient: 'linear-gradient(135deg, #ff7a59, #ff4d4f)' },
					{ title: '桌码管理', desc: '维护桌号二维码', url: '/pages/table-qrcode/list', icon: '桌', gradient: 'linear-gradient(135deg, #2f6bff, #74a2ff)' },
					{ title: '新增桌码', desc: '快速生成点餐码', url: '/pages/table-qrcode/add', icon: '+', gradient: 'linear-gradient(135deg, #16a34a, #4ad37d)' },
					{ title: '用户管理', desc: '查看后台账号', url: '/pages/system/user/list', icon: '员', gradient: 'linear-gradient(135deg, #5d6b85, #8a97ad)' }
				]
			};
		},
		computed: {
			todayText() {
				const date = new Date();
				const weekMap = ['日', '一', '二', '三', '四', '五', '六'];
				const pad = (num) => String(num).padStart(2, '0');
				return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} 星期${weekMap[date.getDay()]}`;
			},
			lastUpdatedText() {
				if (!this.lastUpdatedAt) return '尚未刷新';
				const date = new Date(this.lastUpdatedAt);
				const pad = (num) => String(num).padStart(2, '0');
				return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
			},
			dashboardStats() {
				return buildDashboardStats(this.todayOrders, this.tableCount);
			},
			statusDistribution() {
				return buildOrderStatusDistribution(this.todayOrders);
			},
			metricCards() {
				return [
					{
						key: 'orders',
						label: '今日订单',
						value: this.dashboardStats.totalOrders,
						hint: `已接单 ${this.dashboardStats.acceptedOrders} 单`
					},
					{
						key: 'pending',
						label: '待接单',
						value: this.dashboardStats.pendingOrders,
						hint: '优先处理，避免积压'
					},
					{
						key: 'revenue',
						label: '今日营收',
						value: `￥${formatPrice(this.dashboardStats.totalRevenue)}`,
						hint: `已完成 ${this.dashboardStats.completedOrders} 单`
					},
					{
						key: 'table',
						label: '桌号总数',
						value: this.dashboardStats.tableCount,
						hint: '门店可扫码桌码总量'
					}
				];
			}
		},
		onReady() {
			this.checkdbInit();
			this.loadDashboard();
		},
		methods: {
			formatPrice,
			getOrderStatusMeta,
			getOrderStatusText,
			getOrderTypeMeta,
			getOrderTypeText,
			async loadDashboard() {
				if (this.loading) return;
				this.loading = true;
				try {
					await Promise.all([
						this.loadTodayOrders(),
						this.loadRecentOrders(),
						this.loadTableCount()
					]);
					this.lastUpdatedAt = Date.now();
				} catch (err) {
					uni.showToast({ title: '看板加载失败', icon: 'none' });
				} finally {
					this.loading = false;
				}
			},
			async loadTodayOrders() {
				const today = new Date();
				today.setHours(0, 0, 0, 0);
				const res = await db
					.collection('order')
					.where(`create_date >= ${today.getTime()}`)
					.field('total_price,status')
					.limit(500)
					.get();
				this.todayOrders = (res.result && res.result.data) || [];
			},
			async loadRecentOrders() {
				const res = await db
					.collection('order')
					.field('order_no,order_type,table_no,total_price,status,create_date')
					.orderBy('create_date', 'desc')
					.limit(8)
					.get();
				this.recentOrders = (res.result && res.result.data) || [];
			},
			async loadTableCount() {
				const res = await db.collection('table-qrcode').count();
				this.tableCount = (res.result && res.result.total) || 0;
			},
			viewDetail(id) {
				uni.navigateTo({ url: `/pages/order/detail?id=${id}` });
			},
			navigateTo(url) {
				uni.navigateTo({ url });
			},
			async checkdbInit() {
				try {
					const res = await db.collection('opendb-admin-menus').count();
					this.showdbInit = !res.result || res.result.total === 0;
				} catch (err) {
					this.showdbInit = false;
				}
			}
		}
	};
</script>

<style scoped lang="scss">
	.dashboard-head {
		align-items: center;
	}

	.hero-panel {
		margin-bottom: 18px;
		border: none;
		background: linear-gradient(135deg, #2358e5 0%, #4f7fff 55%, #7ea7ff 100%);
		box-shadow: 0 24px 44px rgba(36, 88, 229, 0.26);
	}

	.hero-panel::after {
		content: '';
		position: absolute;
		right: -48px;
		top: -34px;
		width: 168px;
		height: 168px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.15);
	}

	.hero-panel__body {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 18px;
	}

	.hero-panel__main,
	.hero-panel__aside {
		display: flex;
		flex-direction: column;
	}

	.hero-panel__eyebrow {
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: rgba(255, 255, 255, 0.82);
	}

	.hero-panel__title {
		margin-top: 8px;
		font-size: 28px;
		font-weight: 800;
		color: #fff;
	}

	.hero-panel__desc {
		margin-top: 10px;
		max-width: 560px;
		font-size: 14px;
		line-height: 1.7;
		color: rgba(255, 255, 255, 0.88);
	}

	.hero-panel__meta {
		margin-top: 16px;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 10px;
	}

	.hero-panel__note {
		font-size: 13px;
		font-weight: 700;
		color: rgba(255, 255, 255, 0.96);
	}

	.hero-panel__divider {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.56);
	}

	.hero-panel__date {
		font-size: 18px;
		font-weight: 700;
		color: #fff;
		text-align: right;
	}

	.hero-panel__sub {
		margin-top: 8px;
		font-size: 12px;
		color: rgba(255, 255, 255, 0.82);
		text-align: right;
	}

	.dashboard-metrics {
		margin-bottom: 18px;
	}

	.metric-card {
		position: relative;
		overflow: hidden;
	}

	.metric-card::after {
		content: '';
		position: absolute;
		right: -18px;
		bottom: -26px;
		width: 82px;
		height: 82px;
		border-radius: 50%;
		background: rgba(47, 107, 255, 0.08);
	}

	.metric-card__hint {
		position: relative;
		z-index: 1;
		margin-top: 8px;
		font-size: 12px;
		color: var(--admin-text-secondary);
	}

	.metric-card--pending .admin-metric-card__value {
		color: var(--admin-accent);
	}

	.metric-card--revenue .admin-metric-card__value {
		color: var(--admin-success);
	}

	.metric-card--table .admin-metric-card__value {
		color: var(--admin-brand);
	}

	.dashboard-row {
		display: grid;
		grid-template-columns: 1.1fr 0.9fr;
		gap: 18px;
		margin-bottom: 18px;
	}

	.status-list {
		display: grid;
		gap: 16px;
	}

	.status-list__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.status-list__label {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-size: 13px;
		font-weight: 700;
		color: var(--admin-text);
	}

	.status-list__dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
	}

	.status-list__count {
		font-size: 12px;
		color: var(--admin-text-secondary);
	}

	.status-list__track {
		margin-top: 8px;
		height: 10px;
		border-radius: 999px;
		background: #e9f0ff;
		overflow: hidden;
	}

	.status-list__fill {
		height: 100%;
		border-radius: 999px;
	}

	.action-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px;
	}

	.action-grid__item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 16px;
		border-radius: 14px;
		border: 1px solid #e4ecff;
		background: linear-gradient(140deg, #fbfcff, #f4f8ff);
		cursor: pointer;
		transition: transform 0.2s ease, box-shadow 0.2s ease;
	}

	.action-grid__item:hover {
		transform: translateY(-2px);
		box-shadow: 0 14px 26px rgba(31, 58, 116, 0.12);
	}

	.action-grid__icon {
		width: 42px;
		height: 42px;
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.action-grid__icon text {
		font-size: 18px;
		font-weight: 800;
		color: #fff;
	}

	.action-grid__body {
		display: flex;
		flex-direction: column;
	}

	.action-grid__title {
		font-size: 14px;
		font-weight: 700;
		color: var(--admin-text);
	}

	.action-grid__desc {
		margin-top: 4px;
		font-size: 12px;
		line-height: 1.5;
		color: var(--admin-text-secondary);
	}

	.recent-panel {
		margin-bottom: 0;
	}

	.order-no {
		font-size: 12px;
		color: #4c6088;
		word-break: break-all;
	}

	.table-no {
		font-weight: 700;
		color: #c9820a;
	}

	.no-data {
		color: var(--admin-text-tertiary);
	}

	.price-text {
		font-weight: 800;
		color: var(--admin-danger);
	}

	@media screen and (max-width: 960px) {
		.dashboard-row {
			grid-template-columns: 1fr;
		}

		.hero-panel__body {
			flex-direction: column;
		}

		.hero-panel__date,
		.hero-panel__sub {
			text-align: left;
		}
	}

	@media screen and (max-width: 640px) {
		.action-grid {
			grid-template-columns: 1fr;
		}

		.hero-panel__title {
			font-size: 24px;
		}
	}
</style>
