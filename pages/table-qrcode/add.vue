<template>
	<view class="admin-shell">
		<view class="uni-header admin-page-head">
			<view class="admin-page-head__copy">
				<text class="admin-page-head__eyebrow">Create Table QR</text>
				<text class="admin-page-head__title">新增桌码</text>
				<text class="admin-page-head__desc">输入桌号后系统会自动生成小程序点餐码，适用于堂食扫码点单。</text>
			</view>
			<view class="admin-page-head__actions">
				<navigator open-type="navigateBack">
					<button class="uni-button" type="default" size="mini">返回列表</button>
				</navigator>
			</view>
		</view>

		<view class="uni-container create-page">
			<view class="admin-panel admin-panel--soft">
				<view class="admin-panel__body">
					<view class="admin-section-title">
						<text class="admin-section-title__text">桌号信息</text>
						<text class="admin-section-title__meta">生成后可立即用于桌贴</text>
					</view>
					<uni-forms ref="form" :model="formData" validateTrigger="bind">
						<uni-forms-item name="table_no" label="桌号" required>
							<uni-easyinput placeholder="请输入餐桌编号（正整数）" type="number" v-model="formData.table_no"></uni-easyinput>
						</uni-forms-item>
						<view class="form-actions">
							<button type="primary" class="uni-button" :loading="loading" :disabled="loading" @click="submit">新增并生成</button>
						</view>
					</uni-forms>
				</view>
			</view>

			<view v-if="qrcodeResult" class="admin-panel admin-panel--soft">
				<view class="admin-panel__body result-panel">
					<view class="admin-section-title">
						<text class="admin-section-title__text">生成结果</text>
						<text class="admin-section-title__meta">桌号 {{ qrcodeResult.table_no }}</text>
					</view>
					<image class="result-panel__image" :src="qrcodeResult.qrcode_temp_url" mode="aspectFit" @error="onImageError"></image>
					<view class="result-panel__meta">
						<text class="result-panel__label">云存储 fileID</text>
						<text class="result-panel__value" selectable>{{ qrcodeResult.qrcode_url }}</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	const tableManagerObj = uniCloud.importObject('table-manager');

	export default {
		data() {
			return {
				formData: {
					table_no: null
				},
				loading: false,
				qrcodeResult: null,
				rules: {
					table_no: {
						rules: [
							{ required: true, errorMessage: '请输入桌号' },
							{
								validateFunction(rule, value, data, callback) {
									const num = Number.parseInt(value, 10);
									if (!num || num <= 0) {
										callback('桌号必须为正整数');
									}
									return true;
								}
							}
						]
					}
				}
			};
		},
		onReady() {
			this.$refs.form.setRules(this.rules);
		},
		methods: {
			async submit() {
				try {
					await this.$refs.form.validate();
				} catch {
					return;
				}

				const tableNo = Number.parseInt(this.formData.table_no, 10);

				this.loading = true;
				uni.showLoading({ title: '正在生成小程序码…', mask: true });

				try {
					const res = await tableManagerObj.generateQrcode(tableNo);
					if (res.code !== 0) {
						uni.showModal({ content: res.msg || '生成失败', showCancel: false });
						return;
					}

					let tempUrl = '';
					try {
						const urlRes = await uniCloud.getTempFileURL({
							fileList: [res.data.qrcode_url]
						});
						if (urlRes.fileList && urlRes.fileList.length > 0) {
							tempUrl = urlRes.fileList[0].tempFileURL;
						}
					} catch (err) {
						tempUrl = '';
					}

					this.qrcodeResult = {
						...res.data,
						qrcode_temp_url: tempUrl
					};

					uni.showToast({ title: '生成成功' });
					this.getOpenerEventChannel().emit('refreshData');
				} catch (err) {
					uni.showModal({
						content: err.message || '生成小程序码失败',
						showCancel: false
					});
				} finally {
					this.loading = false;
					uni.hideLoading();
				}
			},
			onImageError() {
				uni.showToast({ title: '图片加载失败', icon: 'none' });
			}
		}
	};
</script>

<style scoped lang="scss">
	.create-page {
		display: grid;
		gap: 18px;
	}

	.form-actions {
		display: flex;
		justify-content: flex-start;
		gap: 10px;
	}

	.result-panel {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.result-panel__image {
		width: 280px;
		height: 280px;
		border-radius: 16px;
		border: 1px solid #dce7ff;
		background: #fff;
		box-shadow: 0 12px 24px rgba(31, 58, 116, 0.1);
	}

	.result-panel__meta {
		margin-top: 18px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		text-align: center;
	}

	.result-panel__label {
		font-size: 12px;
		color: var(--admin-text-secondary);
	}

	.result-panel__value {
		font-size: 13px;
		line-height: 1.6;
		color: var(--admin-text);
		word-break: break-all;
	}
</style>
