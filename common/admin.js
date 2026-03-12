export const ORDER_STATUS = Object.freeze({
	PENDING: 0,
	ACCEPTED: 1,
	COMPLETED: 2,
	CANCELED: 3
});

const ORDER_STATUS_META = Object.freeze({
	[ORDER_STATUS.PENDING]: { key: 'pending', label: '待接单', color: '#f59e0b' },
	[ORDER_STATUS.ACCEPTED]: { key: 'accepted', label: '已接单', color: '#2f6bff' },
	[ORDER_STATUS.COMPLETED]: { key: 'completed', label: '已完成', color: '#16a34a' },
	[ORDER_STATUS.CANCELED]: { key: 'canceled', label: '已取消', color: '#8a94a6' }
});

const ORDER_TYPE_META = Object.freeze({
	0: { key: 'dine-in', label: '堂食' },
	1: { key: 'takeout', label: '外卖' }
});

const STATUS_SEQUENCE = [
	{ status: ORDER_STATUS.PENDING, ...ORDER_STATUS_META[ORDER_STATUS.PENDING] },
	{ status: ORDER_STATUS.ACCEPTED, ...ORDER_STATUS_META[ORDER_STATUS.ACCEPTED] },
	{ status: ORDER_STATUS.COMPLETED, ...ORDER_STATUS_META[ORDER_STATUS.COMPLETED] },
	{ status: ORDER_STATUS.CANCELED, ...ORDER_STATUS_META[ORDER_STATUS.CANCELED] }
];

function createStatusCounter(orders = []) {
	return orders.reduce((result, item) => {
		const status = Number(item.status);
		if (!Number.isNaN(status)) {
			result[status] = (result[status] || 0) + 1;
		}
		return result;
	}, {});
}

export function formatPrice(value) {
	return Number(value || 0).toFixed(2);
}

export function formatDateTime(value, withSeconds = true) {
	if (!value) return '';
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '';
	const pad = (num) => String(num).padStart(2, '0');
	const text = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
	return withSeconds ? `${text}:${pad(date.getSeconds())}` : text;
}

export function getOrderStatusMeta(status) {
	return ORDER_STATUS_META[status] || { key: 'unknown', label: '未知', color: '#8a94a6' };
}

export function getOrderStatusText(status) {
	return getOrderStatusMeta(status).label;
}

export function getOrderTypeMeta(orderType) {
	return ORDER_TYPE_META[orderType] || ORDER_TYPE_META[0];
}

export function getOrderTypeText(orderType) {
	return getOrderTypeMeta(orderType).label;
}

export function normalizeOrderDetail(order = {}) {
	return {
		...order,
		items: Array.isArray(order.items) ? order.items : []
	};
}

export function buildOrderStatusDistribution(orders = []) {
	const counts = createStatusCounter(orders);
	const total = orders.length;

	return STATUS_SEQUENCE.map((item) => ({
		...item,
		count: counts[item.status] || 0,
		percent: total ? Math.round(((counts[item.status] || 0) / total) * 100) : 0
	}));
}

export function buildDashboardStats(orders = [], tableCount = 0) {
	const summary = orders.reduce((result, item) => {
		const status = Number(item.status);
		if (!Number.isNaN(status)) {
			result.counts[status] = (result.counts[status] || 0) + 1;
		}
		if (status === ORDER_STATUS.COMPLETED) {
			result.totalRevenue += Number(item.total_price || 0);
		}
		return result;
	}, {
		counts: {},
		totalRevenue: 0
	});

	return {
		totalOrders: orders.length,
		pendingOrders: summary.counts[ORDER_STATUS.PENDING] || 0,
		acceptedOrders: summary.counts[ORDER_STATUS.ACCEPTED] || 0,
		completedOrders: summary.counts[ORDER_STATUS.COMPLETED] || 0,
		canceledOrders: summary.counts[ORDER_STATUS.CANCELED] || 0,
		totalRevenue: summary.totalRevenue,
		tableCount
	};
}

export function buildSearchWhere(query, fields = []) {
	const keyword = String(query || '').trim();
	if (!keyword || !fields.length) {
		return '';
	}
	const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return fields.map((field) => `/${safeKeyword}/i.test(${field})`).join(' || ');
}
