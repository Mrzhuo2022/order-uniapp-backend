<template>
	<view class="admin-shell">
		<view class="uni-header admin-page-head">
			<view class="admin-page-head__copy">
				<text class="admin-page-head__eyebrow">Edit Table QR</text>
				<text class="admin-page-head__title">修改桌码</text>
				<text class="admin-page-head__desc">可调整桌号、二维码 fileID 和创建时间，适合纠正异常或补录历史数据。</text>
			</view>
			<view class="admin-page-head__actions">
				<navigator open-type="navigateBack">
					<button class="uni-button" type="default" size="mini">返回列表</button>
				</navigator>
			</view>
		</view>

		<view class="uni-container">
			<view class="admin-panel admin-panel--soft">
				<view class="admin-panel__body">
					<view class="admin-section-title">
						<text class="admin-section-title__text">桌码信息</text>
						<text class="admin-section-title__meta">保存后会同步列表页</text>
					</view>
					<uni-forms ref="form" :model="formData" validateTrigger="bind">
						<uni-forms-item name="table_no" label="桌号" required>
							<uni-easyinput placeholder="餐桌编号" type="number" v-model="formData.table_no"></uni-easyinput>
						</uni-forms-item>
						<uni-forms-item name="qrcode_url" label="点餐二维码">
							<uni-easyinput placeholder="小程序码云存储 fileID" v-model="formData.qrcode_url"></uni-easyinput>
						</uni-forms-item>
						<uni-forms-item name="create_date" label="创建时间">
							<uni-datetime-picker return-type="timestamp" v-model="formData.create_date"></uni-datetime-picker>
						</uni-forms-item>
						<view class="form-actions">
							<button type="primary" class="uni-button" :loading="loading" @click="submit">保存修改</button>
						</view>
					</uni-forms>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { validator } from '../../js_sdk/validator/table-qrcode.js';

	const db = uniCloud.database();
	const dbCollectionName = 'table-qrcode';

	function getValidator(fields) {
		const result = {};
		Object.keys(validator).forEach((key) => {
			if (fields.includes(key)) {
				result[key] = validator[key];
			}
		});
		return result;
	}

	export default {
		data() {
			const formData = {
				table_no: null,
				qrcode_url: '',
				create_date: null
			};
			return {
				formData,
				formDataId: '',
				loading: false,
				rules: {
					...getValidator(Object.keys(formData))
				}
			};
		},
		onLoad(e) {
			if (e.id) {
				this.formDataId = e.id;
				this.getDetail(e.id);
			}
		},
		onReady() {
			this.$refs.form.setRules(this.rules);
		},
		methods: {
			async submit() {
				this.loading = true;
				uni.showLoading({ mask: true });
				try {
					const value = await this.$refs.form.validate();
					await db.collection(dbCollectionName).doc(this.formDataId).update(value);
					uni.showToast({ title: '修改成功' });
					this.getOpenerEventChannel().emit('refreshData');
					setTimeout(() => uni.navigateBack(), 500);
				} catch (err) {
					if (err && err.message) {
						uni.showModal({
							content: err.message || '请求服务失败',
							showCancel: false
						});
					}
				} finally {
					this.loading = false;
					uni.hideLoading();
				}
			},
			async getDetail(id) {
				this.loading = true;
				uni.showLoading({ mask: true });
				try {
					const res = await db.collection(dbCollectionName).doc(id).field('table_no,qrcode_url,create_date').get();
					const data = res.result && res.result.data && res.result.data[0];
					if (data) {
						this.formData = {
							...this.formData,
							...data
						};
						return;
					}
					uni.showToast({ title: '桌码记录不存在', icon: 'none' });
				} catch (err) {
					uni.showModal({
						content: err.message || '请求服务失败',
						showCancel: false
					});
				} finally {
					this.loading = false;
					uni.hideLoading();
				}
			}
		}
	};
</script>

<style scoped lang="scss">
	.form-actions {
		display: flex;
		justify-content: flex-start;
		gap: 10px;
	}
</style>
