<template>
	<view class="pointer">
		<block v-for="(item,index) in data" :key="index">
			<template v-if="!item.children || !item.children.length">
				<uni-menu-item :index="item">
					<view class="menu-icon" :class="item.icon"></view>
					<text class="menu-label" :class="{ title: item.icon }">{{item.text}}</text>
				</uni-menu-item>
			</template>
			<uni-sub-menu v-else :index="item">
				<template v-slot:title>
					<view class="menu-icon" :class="item.icon"></view>
					<text class="menu-label" :class="{ title: item.icon }">{{item.text}}</text>
				</template>
				<uni-menu-sidebar class="item-bg"  :data="item.children" :key="item._id" />
			</uni-sub-menu>
		</block>
	</view>
</template>

<script>
	export default {
		name: 'uniMenuSidebar',
		props: {
			data: {
				type: Array,
				default () {
					return []
				}
			}
		},
		data() {
			return {};
		},
		computed: {

		},
		methods: {

		}
	}
</script>

<style lang="scss">
	.menu-icon {
		width: 18px;
		height: 18px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.menu-label {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		transition: opacity 0.2s ease, max-width 0.2s ease, margin 0.2s ease;
	}

	.title {
		margin-left: 5px;
	}
</style>
