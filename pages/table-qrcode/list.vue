<template>
	<view class="admin-shell">
		<view class="uni-header admin-page-head">
			<view class="admin-page-head__copy">
				<text class="admin-page-head__eyebrow">Table QR</text>
				<text class="admin-page-head__title">桌码管理</text>
				<text class="admin-page-head__desc">维护堂食桌号与点餐二维码，支持预览、导出和批量删除。</text>
			</view>
			<view class="admin-page-head__actions table-page-head__actions">
				<input class="uni-search table-search" type="text" v-model.trim="query" @confirm="search" placeholder="搜索桌号" />
				<button class="uni-button" type="default" size="mini" @click="search">搜索</button>
				<button class="uni-button" type="default" size="mini" @click="navigateTo('./add')">新增</button>
				<button class="uni-button" type="default" size="mini" :disabled="!selectedIndexs.length" @click="delTable">批量删除</button>
				<download-excel class="hide-on-phone" :fields="exportExcel.fields" :data="exportExcelData" :type="exportExcel.type" :name="exportExcel.filename">
					<button class="uni-button" type="primary" size="mini">导出 Excel</button>
				</download-excel>
			</view>
		</view>

		<view class="uni-container">
			<unicloud-db
				ref="udb"
				:collection="collectionList"
				field="table_no,qrcode_url,create_date"
				:where="where"
				page-data="replace"
				:orderby="orderby"
				:getcount="true"
				:page-size="options.pageSize"
				:page-current="options.pageCurrent"
				v-slot:default="{ data, pagination, loading, error, options }"
				:options="options"
				loadtime="manual"
				@load="onqueryload"
			>
				<view class="admin-metric-grid table-overview">
					<view v-for="item in getOverviewCards(data)" :key="item.label" class="admin-metric-card table-overview__card" :class="`table-overview__card--${item.key}`">
						<text class="admin-metric-card__label">{{ item.label }}</text>
						<text class="admin-metric-card__value">{{ item.value }}</text>
						<text class="table-overview__hint">{{ item.hint }}</text>
					</view>
				</view>

				<view class="admin-panel admin-panel--soft">
					<view class="admin-panel__body">
						<view class="admin-section-title">
							<text class="admin-section-title__text">桌码列表</text>
							<text class="admin-section-title__meta">{{ pagination.count || 0 }} 个桌号</text>
						</view>

						<view class="admin-table-shell">
							<uni-table
								ref="table"
								:loading="loading"
								:emptyText="error.message || '没有更多数据'"
								border
								stripe
								type="selection"
								@selection-change="selectionChange"
							>
								<uni-tr>
									<uni-th align="center" filter-type="range" @filter-change="filterChange($event, 'table_no')" sortable @sort-change="sortChange($event, 'table_no')">桌号</uni-th>
									<uni-th align="center" filter-type="search" @filter-change="filterChange($event, 'qrcode_url')" sortable @sort-change="sortChange($event, 'qrcode_url')">点餐二维码</uni-th>
									<uni-th align="center" filter-type="timestamp" @filter-change="filterChange($event, 'create_date')" sortable @sort-change="sortChange($event, 'create_date')">创建时间</uni-th>
									<uni-th align="center">操作</uni-th>
								</uni-tr>
								<uni-tr v-for="item in data" :key="item._id">
									<uni-td align="center">
										<text class="table-no-text">{{ item.table_no }}</text>
									</uni-td>
									<uni-td align="center">
										<view v-if="item.qrcode_url" class="qrcode-preview" @click="previewQrcode(item.qrcode_url)">
											<image :src="getQrcodeThumb(item.qrcode_url)" mode="aspectFit" class="qrcode-preview__image"></image>
											<text class="qrcode-preview__text">点击预览</text>
										</view>
										<text v-else class="no-qrcode">暂无二维码</text>
									</uni-td>
									<uni-td align="center">
										<uni-dateformat :threshold="[0, 0]" :date="item.create_date"></uni-dateformat>
									</uni-td>
									<uni-td align="center">
										<view class="action-group">
											<button @click="navigateTo(`./edit?id=${item._id}`, false)" class="uni-button" size="mini" type="primary">修改</button>
											<button @click="confirmDelete(item._id)" class="uni-button" size="mini" type="warn">删除</button>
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
	import { enumConverter, filterToWhere } from '../../js_sdk/validator/table-qrcode.js';
	import { buildSearchWhere } from '@/common/admin.js';

	const db = uniCloud.database();
	const pageSize = 20;
	const pageCurrent = 1;

	const orderByMapping = {
		ascending: 'asc',
		descending: 'desc'
	};

	export default {
		data() {
			return {
				collectionList: 'table-qrcode',
				query: '',
				where: '',
				orderby: '',
				selectedIndexs: [],
				options: {
					pageSize,
					pageCurrent,
					filterData: {},
					...enumConverter
				},
				exportExcel: {
					filename: 'table-qrcode.xls',
					type: 'xls',
					fields: {
						桌号: 'table_no',
						点餐二维码: 'qrcode_url',
						创建时间: 'create_date'
					}
				},
				exportExcelData: [],
				qrcodeTempUrlMap: {}
			};
		},
		onLoad() {
			this._filter = {};
		},
		onReady() {
			this.$refs.udb.loadData();
		},
		methods: {
			onqueryload(data) {
				this.exportExcelData = data;
				this.resolveQrcodeThumbs(data);
			},
			getOverviewCards(list) {
				const withQrcode = list.filter((item) => item.qrcode_url).length;
				return [
					{ key: 'all', label: '当前页桌号', value: list.length, hint: '当前筛选结果' },
					{ key: 'selected', label: '已选中', value: this.selectedIndexs.length, hint: '可执行批量删除' },
					{ key: 'qrcode', label: '已配置二维码', value: withQrcode, hint: '可直接扫码点餐' },
					{ key: 'missing', label: '待补齐', value: list.length - withQrcode, hint: '建议尽快生成二维码' }
				];
			},
			getWhere() {
				return buildSearchWhere(this.query, ['table_no']);
			},
			search() {
				this.where = this.getWhere();
				this.$nextTick(() => {
					this.loadData();
				});
			},
			loadData(clear = true) {
				this.$refs.udb.loadData({ clear });
			},
			onPageChanged(e) {
				this.selectedIndexs.length = 0;
				this.$refs.table.clearSelection();
				this.$refs.udb.loadData({ current: e.current });
			},
			navigateTo(url, clear = true) {
				uni.navigateTo({
					url,
					events: {
						refreshData: () => {
							this.loadData(clear);
						}
					}
				});
			},
			selectedItems() {
				const dataList = (this.$refs.udb && this.$refs.udb.dataList) || [];
				return this.selectedIndexs
					.map((index) => dataList[index] && dataList[index]._id)
					.filter(Boolean);
			},
			delTable() {
				this.$refs.udb.remove(this.selectedItems(), {
					success: () => {
						this.$refs.table.clearSelection();
						this.selectedIndexs = [];
					}
				});
			},
			selectionChange(e) {
				this.selectedIndexs = e.detail.index;
			},
			getQrcodeThumb(fileID) {
				return this.qrcodeTempUrlMap[fileID] || fileID;
			},
			confirmDelete(id) {
				this.$refs.udb.remove(id, {
					success: () => {
						this.$refs.table.clearSelection();
						this.selectedIndexs = [];
					}
				});
			},
			sortChange(e, name) {
				this.orderby = e.order ? `${name} ${orderByMapping[e.order]}` : '';
				this.$refs.table.clearSelection();
				this.$nextTick(() => {
					this.$refs.udb.loadData();
				});
			},
			filterChange(e, name) {
				this._filter[name] = {
					type: e.filterType,
					value: e.filter
				};
				const newWhere = filterToWhere(this._filter, db.command);
				this.where = Object.keys(newWhere).length ? newWhere : '';
				this.$nextTick(() => {
					this.$refs.udb.loadData();
				});
			},
			previewQrcode(fileID) {
				uniCloud.getTempFileURL({
					fileList: [fileID]
				}).then((res) => {
					if (res.fileList && res.fileList.length) {
						uni.previewImage({
							urls: [res.fileList[0].tempFileURL]
						});
					}
				}).catch(() => {
					uni.showToast({ title: '预览失败', icon: 'none' });
				});
			},
			async resolveQrcodeThumbs(list) {
				const fileList = Array.from(new Set((list || [])
					.map((item) => item.qrcode_url)
					.filter(Boolean)));
				if (!fileList.length) {
					this.qrcodeTempUrlMap = {};
					return;
				}
				try {
					const res = await uniCloud.getTempFileURL({ fileList });
					const nextMap = {};
					(res.fileList || []).forEach((item) => {
						if (item.fileID && item.tempFileURL) {
							nextMap[item.fileID] = item.tempFileURL;
						}
					});
					this.qrcodeTempUrlMap = nextMap;
				} catch (err) {
					this.qrcodeTempUrlMap = {};
				}
			}
		}
	};
</script>

<style scoped lang="scss">
	.table-page-head__actions {
		gap: 10px;
	}

	.table-search {
		min-width: 220px;
	}

	.table-overview {
		margin-bottom: 18px;
	}

	.table-overview__card {
		position: relative;
		overflow: hidden;
	}

	.table-overview__card::after {
		content: '';
		position: absolute;
		right: -18px;
		bottom: -26px;
		width: 80px;
		height: 80px;
		border-radius: 50%;
		background: rgba(47, 107, 255, 0.08);
	}

	.table-overview__hint {
		position: relative;
		z-index: 1;
		margin-top: 8px;
		font-size: 12px;
		color: var(--admin-text-secondary);
	}

	.table-overview__card--selected .admin-metric-card__value {
		color: var(--admin-brand);
	}

	.table-overview__card--qrcode .admin-metric-card__value {
		color: var(--admin-success);
	}

	.table-overview__card--missing .admin-metric-card__value {
		color: var(--admin-accent);
	}

	.table-no-text {
		font-weight: 800;
		color: var(--admin-text);
	}

	.qrcode-preview {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		cursor: pointer;
	}

	.qrcode-preview__image {
		width: 72px;
		height: 72px;
		padding: 6px;
		border-radius: 14px;
		border: 1px solid #dce7ff;
		background: #fff;
		box-shadow: 0 10px 18px rgba(31, 58, 116, 0.12);
	}

	.qrcode-preview__text {
		font-size: 12px;
		color: var(--admin-brand);
		font-weight: 700;
	}

	.no-qrcode {
		color: var(--admin-text-tertiary);
	}

	.action-group {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 6px;
	}

	@media screen and (max-width: 960px) {
		.table-search {
			min-width: 180px;
		}
	}

	@media screen and (max-width: 640px) {
		.table-search {
			width: 100%;
			min-width: 0;
		}
	}
</style>
