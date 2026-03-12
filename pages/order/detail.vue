<template>
	<view class="admin-shell">
		<view class="uni-header admin-page-head">
			<view class="admin-page-head__copy">
				<text class="admin-page-head__eyebrow">Order Detail</text>
				<text class="admin-page-head__title">订单详情</text>
				<text class="admin-page-head__desc">查看订单结构、履约状态和菜品明细，必要时可直接完成状态操作。</text>
			</view>
			<view class="admin-page-head__actions">
				<view v-if="order" class="admin-status" :class="`admin-status--${getOrderStatusMeta(order.status).key}`">
					{{ getOrderStatusText(order.status) }}
				</view>
				<button class="uni-button" size="mini" type="default" @click="goBack">返回列表</button>
			</view>
		</view>

		<view class="uni-container">
			<view v-if="order" class="detail-content">
				<view class="admin-panel detail-hero">
					<view class="admin-panel__body detail-hero__body">
						<view class="detail-hero__main">
							<text class="detail-hero__label">订单号 {{ order.order_no }}</text>
							<view class="detail-hero__meta">
								<view class="admin-type" :class="`admin-type--${getOrderTypeMeta(order.order_type).key}`">
									{{ getOrderTypeText(order.order_type) }}
								</view>
								<text class="detail-hero__desc">{{ formatDateTime(order.create_date) }}</text>
							</view>
						</view>
						<view class="detail-hero__amount">
							<text class="detail-hero__amount-label">合计金额</text>
							<text class="detail-hero__amount-value">￥{{ formatPrice(order.total_price) }}</text>
						</view>
					</view>
				</view>

				<view class="detail-grid">
					<view class="admin-panel admin-panel--soft">
						<view class="admin-panel__body">
							<view class="admin-section-title">
								<text class="admin-section-title__text">履约进度</text>
								<text class="admin-section-title__meta">{{ getOrderStatusText(order.status) }}</text>
							</view>
							<view class="timeline">
								<view v-for="item in timeline" :key="item.key" class="timeline__item">
									<view class="timeline__dot" :class="`timeline__dot--${item.state}`"></view>
									<view class="timeline__body">
										<text class="timeline__title">{{ item.label }}</text>
										<text class="timeline__desc">{{ item.desc }}</text>
									</view>
								</view>
							</view>
						</view>
					</view>

					<view class="admin-panel admin-panel--soft">
						<view class="admin-panel__body">
							<view class="admin-section-title">
								<text class="admin-section-title__text">基础信息</text>
								<text class="admin-section-title__meta">{{ order.total_num }} 件商品</text>
							</view>
							<view class="info-grid">
								<view class="info-item">
									<text class="info-item__label">订单编号</text>
									<text class="info-item__value">{{ order.order_no }}</text>
								</view>
								<view class="info-item">
									<text class="info-item__label">订单类型</text>
									<text class="info-item__value">{{ getOrderTypeText(order.order_type) }}</text>
								</view>
								<view class="info-item" v-if="order.order_type === 0 && order.table_no">
									<text class="info-item__label">桌号</text>
									<text class="info-item__value info-item__value--accent">{{ order.table_no }}号桌</text>
								</view>
								<view class="info-item" v-if="order.order_type === 0 && order.people_count">
									<text class="info-item__label">用餐人数</text>
									<text class="info-item__value">{{ order.people_count }}人</text>
								</view>
								<view class="info-item" v-if="order.order_type === 1 && order.delivery_time">
									<text class="info-item__label">配送时间</text>
									<text class="info-item__value">{{ order.delivery_time }}</text>
								</view>
								<view class="info-item" v-if="order.order_type === 1 && order.address">
									<text class="info-item__label">配送地址</text>
									<text class="info-item__value">{{ order.address }}</text>
								</view>
								<view class="info-item">
									<text class="info-item__label">下单时间</text>
									<text class="info-item__value">{{ formatDateTime(order.create_date) }}</text>
								</view>
								<view class="info-item">
									<text class="info-item__label">备注留言</text>
									<text class="info-item__value">{{ order.remark || '无' }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>

				<view class="admin-panel admin-panel--soft">
					<view class="admin-panel__body">
						<view class="admin-section-title">
							<text class="admin-section-title__text">菜品明细</text>
							<text class="admin-section-title__meta">共 {{ order.total_num }} 件</text>
						</view>
						<view class="admin-table-shell">
							<uni-table border stripe>
								<uni-tr>
									<uni-th align="center">菜品</uni-th>
									<uni-th align="center">单价</uni-th>
									<uni-th align="center">数量</uni-th>
									<uni-th align="center">小计</uni-th>
								</uni-tr>
								<uni-tr v-for="(item, index) in order.items" :key="index">
									<uni-td align="left">
										<view class="food-cell">
											<image v-if="item.icon" :src="item.icon" class="food-cell__image" mode="aspectFill"></image>
											<view class="food-cell__body">
												<text class="food-cell__name">{{ item.name }}</text>
												<text v-if="item.desc" class="food-cell__desc">{{ item.desc }}</text>
											</view>
										</view>
									</uni-td>
									<uni-td align="center">
										<text class="price-text">￥{{ formatPrice(item.price) }}</text>
									</uni-td>
									<uni-td align="center">x{{ item.quantity }}</uni-td>
									<uni-td align="center">
										<text class="price-text">￥{{ calcItemTotal(item) }}</text>
									</uni-td>
								</uni-tr>
							</uni-table>
						</view>
						<view class="detail-total">
							共 <text class="detail-total__count">{{ order.total_num }}</text> 件，合计
							<text class="detail-total__price">￥{{ formatPrice(order.total_price) }}</text>
						</view>
					</view>
				</view>

				<view v-if="order.status < ORDER_STATUS.COMPLETED" class="admin-panel admin-panel--soft">
					<view class="admin-panel__body detail-actions">
						<button v-if="order.status === ORDER_STATUS.PENDING" class="uni-button" type="primary" :loading="actionLoading" @click="acceptOrder">接单</button>
						<button v-if="order.status === ORDER_STATUS.ACCEPTED" class="uni-button" type="primary" :loading="actionLoading" @click="completeOrder">完成订单</button>
						<button class="uni-button" type="warn" :loading="actionLoading" @click="cancelOrder">取消订单</button>
					</view>
				</view>
			</view>

			<view v-else class="admin-panel admin-panel--soft">
				<view class="admin-empty">{{ loading ? '加载中...' : '订单不存在或已被删除' }}</view>
			</view>
		</view>
	</view>
</template>

<script>
	import {
		ORDER_STATUS,
		formatDateTime,
		formatPrice,
		getOrderStatusMeta,
		getOrderStatusText,
		getOrderTypeMeta,
		getOrderTypeText,
		normalizeOrderDetail
	} from '@/common/admin.js';

	export default {
		data() {
			return {
				ORDER_STATUS,
				orderId: '',
				order: null,
				loading: false,
				actionLoading: false
			};
		},
		computed: {
			timeline() {
				if (!this.order) return [];
				if (this.order.status === ORDER_STATUS.CANCELED) {
					return [
						{ key: 'created', label: '订单提交', desc: formatDateTime(this.order.create_date), state: 'done' },
						{ key: 'canceled', label: '订单取消', desc: '订单已终止，不再继续履约', state: 'current' }
					];
				}
				return [
					{ key: 'created', label: '订单提交', desc: formatDateTime(this.order.create_date), state: 'done' },
					{
						key: 'accepted',
						label: '门店接单',
						desc: '门店已确认并开始处理',
						state: this.order.status === ORDER_STATUS.ACCEPTED
							? 'current'
							: this.order.status > ORDER_STATUS.ACCEPTED
								? 'done'
								: 'waiting'
					},
					{
						key: 'completed',
						label: '订单完成',
						desc: '订单已完成履约',
						state: this.order.status === ORDER_STATUS.COMPLETED ? 'current' : 'waiting'
					}
				];
			}
		},
		onLoad(params) {
			this.orderId = params.id || '';
			if (this.orderId) {
				this.loadDetail();
			}
		},
		methods: {
			formatDateTime,
			formatPrice,
			getOrderStatusMeta,
			getOrderStatusText,
			getOrderTypeMeta,
			getOrderTypeText,
			async loadDetail() {
				this.loading = true;
				try {
					const orderManager = uniCloud.importObject('order-manager');
					const res = await orderManager.getOrderDetail(this.orderId);
					if (res.code === 0) {
						this.order = normalizeOrderDetail(res.data || {});
					} else {
						uni.showToast({ title: res.msg || '加载失败', icon: 'none' });
					}
				} catch (err) {
					uni.showToast({ title: '加载失败', icon: 'none' });
				} finally {
					this.loading = false;
				}
			},
			calcItemTotal(item) {
				return formatPrice(Number(item.price || 0) * Number(item.quantity || 0));
			},
			goBack() {
				const pages = getCurrentPages();
				if (pages.length > 1) {
					uni.navigateBack();
					return;
				}
				uni.reLaunch({ url: '/pages/order/list' });
			},
			async acceptOrder() {
				await this.updateStatus(ORDER_STATUS.ACCEPTED, '确认接单？');
			},
			async completeOrder() {
				await this.updateStatus(ORDER_STATUS.COMPLETED, '确认订单已完成？');
			},
			async cancelOrder() {
				await this.updateStatus(ORDER_STATUS.CANCELED, '确认取消订单？');
			},
			async updateStatus(status, confirmText) {
				uni.showModal({
					title: '操作确认',
					content: confirmText,
					success: async (res) => {
						if (!res.confirm) {
							return;
						}
						this.actionLoading = true;
						try {
							const orderManager = uniCloud.importObject('order-manager');
							const result = await orderManager.updateOrderStatus(this.orderId, status);
							if (result.code === 0) {
								uni.showToast({ title: '操作成功' });
								await this.loadDetail();
								const pages = getCurrentPages();
								const prevPage = pages[pages.length - 2];
								if (prevPage && prevPage.$vm && prevPage.$vm.loadData) {
									prevPage.$vm.loadData(false);
								}
							} else {
								uni.showToast({ title: result.msg || '操作失败', icon: 'none' });
							}
						} catch (err) {
							uni.showToast({ title: '操作失败', icon: 'none' });
						} finally {
							this.actionLoading = false;
						}
					}
				});
			}
		}
	};
</script>

<style scoped lang="scss">
	.detail-content {
		display: grid;
		gap: 18px;
	}

	.detail-hero {
		border: none;
		background: linear-gradient(135deg, #234fd6 0%, #4477ff 56%, #7fa5ff 100%);
		box-shadow: 0 20px 38px rgba(35, 79, 214, 0.24);
	}

	.detail-hero__body {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
	}

	.detail-hero__main,
	.detail-hero__amount {
		display: flex;
		flex-direction: column;
	}

	.detail-hero__label {
		font-size: 24px;
		font-weight: 800;
		color: #fff;
	}

	.detail-hero__meta {
		margin-top: 10px;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 10px;
	}

	.detail-hero__desc {
		font-size: 13px;
		color: rgba(255, 255, 255, 0.86);
	}

	.detail-hero__amount {
		align-items: flex-end;
	}

	.detail-hero__amount-label {
		font-size: 12px;
		color: rgba(255, 255, 255, 0.82);
	}

	.detail-hero__amount-value {
		margin-top: 4px;
		font-size: 30px;
		font-weight: 800;
		color: #fff;
	}

	.detail-grid {
		display: grid;
		grid-template-columns: 0.92fr 1.08fr;
		gap: 18px;
	}

	.timeline {
		display: grid;
		gap: 16px;
	}

	.timeline__item {
		display: flex;
		align-items: flex-start;
		gap: 12px;
	}

	.timeline__dot {
		width: 14px;
		height: 14px;
		margin-top: 4px;
		border-radius: 50%;
		background: #d3dbeb;
		flex-shrink: 0;
	}

	.timeline__dot--done {
		background: var(--admin-success);
		box-shadow: 0 0 0 6px rgba(22, 163, 74, 0.12);
	}

	.timeline__dot--current {
		background: var(--admin-brand);
		box-shadow: 0 0 0 6px rgba(47, 107, 255, 0.12);
	}

	.timeline__dot--waiting {
		background: #d3dbeb;
	}

	.timeline__body {
		display: flex;
		flex-direction: column;
	}

	.timeline__title {
		font-size: 14px;
		font-weight: 700;
		color: var(--admin-text);
	}

	.timeline__desc {
		margin-top: 4px;
		font-size: 12px;
		line-height: 1.6;
		color: var(--admin-text-secondary);
	}

	.info-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px 18px;
	}

	.info-item {
		display: flex;
		flex-direction: column;
		padding: 14px;
		border-radius: 14px;
		background: #f7faff;
		border: 1px solid #e3ebff;
	}

	.info-item__label {
		font-size: 12px;
		color: var(--admin-text-secondary);
	}

	.info-item__value {
		margin-top: 8px;
		font-size: 14px;
		font-weight: 700;
		line-height: 1.6;
		color: var(--admin-text);
		word-break: break-word;
	}

	.info-item__value--accent {
		color: #cc850b;
	}

	.food-cell {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 4px 0;
	}

	.food-cell__image {
		width: 54px;
		height: 54px;
		border-radius: 12px;
		border: 1px solid #e3ebff;
		background: #fff;
		flex-shrink: 0;
		object-fit: cover;
	}

	.food-cell__body {
		display: flex;
		flex-direction: column;
	}

	.food-cell__name {
		font-size: 14px;
		font-weight: 700;
		color: var(--admin-text);
	}

	.food-cell__desc {
		margin-top: 4px;
		font-size: 12px;
		color: var(--admin-text-secondary);
	}

	.price-text {
		font-weight: 800;
		color: var(--admin-danger);
	}

	.detail-total {
		padding-top: 16px;
		text-align: right;
		font-size: 14px;
		color: var(--admin-text-secondary);
	}

	.detail-total__count {
		font-weight: 800;
		color: var(--admin-text);
	}

	.detail-total__price {
		margin-left: 4px;
		font-size: 20px;
		font-weight: 800;
		color: var(--admin-danger);
	}

	.detail-actions {
		display: flex;
		justify-content: flex-end;
		gap: 10px;
	}

	@media screen and (max-width: 960px) {
		.detail-grid {
			grid-template-columns: 1fr;
		}

		.detail-hero__body {
			flex-direction: column;
		}

		.detail-hero__amount {
			align-items: flex-start;
		}
	}

	@media screen and (max-width: 640px) {
		.info-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
