<template>
	<view class="admin-shell">
		<view class="uni-header admin-page-head">
			<view class="admin-page-head__copy">
				<text class="admin-page-head__eyebrow">Order Center</text>
				<text class="admin-page-head__title">订单管理</text>
				<text class="admin-page-head__desc">统一处理接单、完成、取消等履约动作，并查看当前页订单结构。</text>
			</view>
			<view class="admin-page-head__actions order-page-head__actions">
				<input class="uni-search order-search" type="text" v-model.trim="query" @confirm="search" placeholder="搜索订单编号" />
				<button class="uni-button" type="default" size="mini" @click="search">搜索</button>
				<button class="uni-button" type="default" size="mini" @click="refresh">重置</button>
			</view>
		</view>

		<view class="uni-container">
			<unicloud-db
				ref="udb"
				collection="order"
				field="order_no,order_type,table_no,people_count,total_price,total_num,remark,status,create_date"
				:where="where"
				page-data="replace"
				:orderby="orderby"
				:getcount="true"
				:page-size="options.pageSize"
				:page-current="options.pageCurrent"
				v-slot:default="{ data, pagination, loading, error, options }"
				:options="options"
				loadtime="manual"
			>
				<view class="admin-metric-grid order-overview" v-if="data && data.length">
					<view v-for="item in getOverviewCards(data)" :key="item.label" class="admin-metric-card order-overview__card" :class="`order-overview__card--${item.key}`">
						<text class="admin-metric-card__label">{{ item.label }}</text>
						<text class="admin-metric-card__value">{{ item.value }}</text>
						<text class="order-overview__hint">{{ item.hint }}</text>
					</view>
				</view>

				<view class="admin-panel admin-panel--soft">
					<view class="admin-panel__body">
						<view class="admin-section-title">
							<text class="admin-section-title__text">订单列表</text>
							<text class="admin-section-title__meta">{{ pagination.count || 0 }} 条记录</text>
						</view>

						<view class="admin-table-shell">
							<uni-table :key="tableRenderKey" ref="table" :loading="loading" :emptyText="error.message || '没有更多数据'" border stripe>
								<uni-tr>
									<uni-th align="center" sortable @sort-change="sortChange($event, 'order_no')">订单编号</uni-th>
									<uni-th align="center" filter-type="select" :filter-data="orderTypeOptions" @filter-change="filterChange($event, 'order_type')">类型</uni-th>
									<uni-th align="center" sortable @sort-change="sortChange($event, 'table_no')">桌号</uni-th>
									<uni-th align="center">人数</uni-th>
									<uni-th align="center" sortable @sort-change="sortChange($event, 'total_price')">金额</uni-th>
									<uni-th align="center">数量</uni-th>
									<uni-th align="center" filter-type="select" :filter-data="statusOptions" @filter-change="filterChange($event, 'status')">状态</uni-th>
									<uni-th align="center">备注</uni-th>
									<uni-th align="center" filter-type="timestamp" @filter-change="filterChange($event, 'create_date')" sortable @sort-change="sortChange($event, 'create_date')">下单时间</uni-th>
									<uni-th align="center">操作</uni-th>
								</uni-tr>
								<uni-tr v-for="item in data" :key="item._id">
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
										<text v-if="item.people_count">{{ item.people_count }}人</text>
										<text v-else class="no-data">-</text>
									</uni-td>
									<uni-td align="center">
										<text class="price-text">￥{{ formatPrice(item.total_price) }}</text>
									</uni-td>
									<uni-td align="center">{{ item.total_num }}件</uni-td>
									<uni-td align="center">
										<view class="admin-status" :class="`admin-status--${getOrderStatusMeta(item.status).key}`">
											{{ getOrderStatusText(item.status) }}
										</view>
									</uni-td>
									<uni-td align="center">
										<text class="remark-text" :title="item.remark">{{ item.remark || '无' }}</text>
									</uni-td>
									<uni-td align="center">
										<uni-dateformat :threshold="[0, 0]" :date="item.create_date"></uni-dateformat>
									</uni-td>
									<uni-td align="center">
										<view class="action-group">
											<button @click="viewDetail(item._id)" class="uni-button" size="mini" type="default">详情</button>
											<button v-if="item.status === ORDER_STATUS.PENDING" @click="acceptOrder(item._id)" class="uni-button" size="mini" type="primary" :loading="actionLoadingId === item._id">接单</button>
											<button v-if="item.status === ORDER_STATUS.ACCEPTED" @click="completeOrder(item._id)" class="uni-button complete-btn" size="mini" type="default" :loading="actionLoadingId === item._id">完成</button>
											<button v-if="item.status < ORDER_STATUS.COMPLETED" @click="cancelOrder(item._id)" class="uni-button" size="mini" type="warn" plain :loading="actionLoadingId === item._id">取消</button>
										</view>
									</uni-td>
								</uni-tr>
							</uni-table>
						</view>

						<view class="uni-pagination-box">
							<uni-pagination show-icon :page-size="pagination.size" v-model="pagination.current" :total="pagination.count" @change="onPageChanged" />
						</view>
					</view>
				</view>
			</unicloud-db>
		</view>
	</view>
</template>

<script>
	import { enumConverter, filterToWhere } from '../../js_sdk/validator/order.js';
	import {
		ORDER_STATUS,
		formatPrice,
		getOrderStatusMeta,
		getOrderStatusText,
		getOrderTypeMeta,
		getOrderTypeText
	} from '@/common/admin.js';

	const db = uniCloud.database();
	const dbOrderBy = 'create_date desc';
	const pageSize = 20;
	const pageCurrent = 1;

	const orderByMapping = {
		ascending: 'asc',
		descending: 'desc'
	};

	export default {
		data() {
			return {
				ORDER_STATUS,
				query: '',
				where: '',
				orderby: dbOrderBy,
				actionLoadingId: '',
				tableRenderKey: 0,
				options: {
					pageSize,
					pageCurrent,
					filterData: {},
					...enumConverter
				},
				orderTypeOptions: [
					{ text: '堂食', value: 0 },
					{ text: '外卖', value: 1 }
				],
				statusOptions: [
					{ text: '待接单', value: ORDER_STATUS.PENDING },
					{ text: '已接单', value: ORDER_STATUS.ACCEPTED },
					{ text: '已完成', value: ORDER_STATUS.COMPLETED },
					{ text: '已取消', value: ORDER_STATUS.CANCELED }
				]
			};
		},
		onLoad() {
			this._filter = {};
		},
		onReady() {
			this.$refs.udb.loadData();
		},
		methods: {
			formatPrice,
			getOrderStatusMeta,
			getOrderStatusText,
			getOrderTypeMeta,
			getOrderTypeText,
			getOverviewCards(list) {
				const counts = list.reduce((result, item) => {
					const status = Number(item.status);
					if (!Number.isNaN(status)) {
						result[status] = (result[status] || 0) + 1;
					}
					return result;
				}, {});
				return [
					{ key: 'all', label: '当前页订单', value: list.length, hint: '当前筛选结果' },
					{ key: 'pending', label: '待接单', value: counts[ORDER_STATUS.PENDING] || 0, hint: '优先处理' },
					{ key: 'accepted', label: '已接单', value: counts[ORDER_STATUS.ACCEPTED] || 0, hint: '准备履约中' },
					{ key: 'completed', label: '已完成', value: counts[ORDER_STATUS.COMPLETED] || 0, hint: '可追踪营收' }
				];
			},
			refresh() {
				this.query = '';
				this.orderby = dbOrderBy;
				this._filter = {};
				this.tableRenderKey += 1;
				this.applyFilters();
			},
			buildWhere() {
				const where = filterToWhere(this._filter, db.command);
				const keyword = this.query.trim();
				if (keyword) {
					const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
					where.order_no = new RegExp(safeKeyword, 'i');
				}
				return Object.keys(where).length ? where : '';
			},
			applyFilters() {
				this.options.pageCurrent = pageCurrent;
				this.where = this.buildWhere();
				this.$nextTick(() => {
					this.loadData();
				});
			},
			search() {
				this.applyFilters();
			},
			loadData(clear = true) {
				this.$refs.udb.loadData({ clear });
			},
			onPageChanged(e) {
				this.$refs.udb.loadData({ current: e.current });
			},
			sortChange(e, name) {
				this.orderby = e.order ? `${name} ${orderByMapping[e.order]}` : dbOrderBy;
				this.$nextTick(() => {
					this.$refs.udb.loadData();
				});
			},
			filterChange(e, name) {
				this._filter[name] = {
					type: e.filterType,
					value: e.filter
				};
				this.applyFilters();
			},
			viewDetail(id) {
				uni.navigateTo({
					url: `./detail?id=${id}`
				});
			},
			async acceptOrder(id) {
				await this.updateStatus(id, ORDER_STATUS.ACCEPTED, '确认接单？');
			},
			async completeOrder(id) {
				await this.updateStatus(id, ORDER_STATUS.COMPLETED, '确认订单已完成？');
			},
			async cancelOrder(id) {
				await this.updateStatus(id, ORDER_STATUS.CANCELED, '确认取消订单？');
			},
			async updateStatus(id, status, confirmText) {
				uni.showModal({
					title: '操作确认',
					content: confirmText,
					success: async (res) => {
						if (!res.confirm) {
							return;
						}
						this.actionLoadingId = id;
						try {
							const orderManager = uniCloud.importObject('order-manager');
							const result = await orderManager.updateOrderStatus(id, status);
							if (result.code === 0) {
								uni.showToast({ title: '操作成功' });
								this.loadData(false);
							} else {
								uni.showToast({ title: result.msg || '操作失败', icon: 'none' });
							}
						} catch (err) {
							uni.showToast({ title: '操作失败', icon: 'none' });
						} finally {
							this.actionLoadingId = '';
						}
					}
				});
			}
		}
	};
</script>

<style scoped lang="scss">
	.order-page-head__actions {
		gap: 10px;
	}

	.order-search {
		min-width: 240px;
	}

	.order-overview {
		margin-bottom: 18px;
	}

	.order-overview__card {
		position: relative;
		overflow: hidden;
	}

	.order-overview__card::after {
		content: '';
		position: absolute;
		right: -18px;
		bottom: -28px;
		width: 82px;
		height: 82px;
		border-radius: 50%;
		background: rgba(47, 107, 255, 0.08);
	}

	.order-overview__card--pending .admin-metric-card__value {
		color: #d88b17;
	}

	.order-overview__card--accepted .admin-metric-card__value {
		color: var(--admin-brand);
	}

	.order-overview__card--completed .admin-metric-card__value {
		color: var(--admin-success);
	}

	.order-overview__hint {
		position: relative;
		z-index: 1;
		margin-top: 8px;
		font-size: 12px;
		color: var(--admin-text-secondary);
	}

	.order-no {
		font-size: 12px;
		color: #4c6088;
		word-break: break-all;
	}

	.table-no {
		font-weight: 700;
		color: #cb840c;
	}

	.price-text {
		font-weight: 800;
		color: var(--admin-danger);
	}

	.remark-text {
		display: inline-block;
		max-width: 140px;
		font-size: 12px;
		color: var(--admin-text-secondary);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.no-data {
		color: var(--admin-text-tertiary);
	}

	.action-group {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 6px;
	}

	.complete-btn {
		border-color: #a5d7bc !important;
		color: #0f9d68 !important;
		background: #f2fff8 !important;
	}

	@media screen and (max-width: 960px) {
		.order-search {
			min-width: 180px;
		}
	}

	@media screen and (max-width: 640px) {
		.order-search {
			width: 100%;
			min-width: 0;
		}
	}
</style>
