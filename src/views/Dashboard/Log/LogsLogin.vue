<template>
	<div class="container">
		<el-page-header @back="goBack" class="ph">
			<template #content>
				<span class="text-large font-600 mr-3">操作日志</span>
			</template>
		</el-page-header>

		<div class="toolbar">
			<el-input v-model="searchKeyword" placeholder="请输入关键字" class="search-input" clearable />
			<el-button type="primary" :icon="Search" @click="searchLogs" class="search-btn">
				搜索
			</el-button>
		</div>

		<!-- 操作日志表格 -->
		<el-table :data="pagedData" class="log-table" border>
			<el-table-column prop="id" label="ID" min-width="80" align="center" />
			<el-table-column prop="text" label="登录内容" min-width="300" align="center" />
			<el-table-column prop="time" label="操作时间" min-width="180" align="center" />
		</el-table>

		<!-- 分页组件 -->
		<el-pagination class="pagination" background layout="total, sizes, prev, pager, next, jumper"
			:total="filteredData.length" v-model:current-page="currentPage" v-model:page-size="pageSize" />
	</div>
</template>

<script lang="ts" setup>
	import { ref, onMounted, computed } from 'vue'
	import { ElMessage } from 'element-plus'
	import { Search } from '@element-plus/icons-vue'
	import { useRouter } from 'vue-router'

	const router = useRouter()
	const goBack = () => {
		router.back()
	}

	// 操作日志接口数据类型
	interface OpLog {
		id : string
		text : string
		time : string
	}

	// 搜索关键字
	const searchKeyword = ref('')

	// 存储所有日志数据
	const allData = ref<OpLog[]>([])

	// 根据搜索关键字过滤后的数据
	const filteredData = computed(() => {
		const keyword = searchKeyword.value.trim().toLowerCase()
		if (!keyword) return allData.value
		return allData.value.filter(log =>
			log.text.toLowerCase().includes(keyword) ||
			log.time.toLowerCase().includes(keyword)
		)
	})

	// 分页参数
	const currentPage = ref(1)
	const pageSize = ref(10)

	// 当前页显示的数据（前端分页）
	const pagedData = computed(() => {
		const start = (currentPage.value - 1) * pageSize.value
		return filteredData.value.slice(start, start + pageSize.value)
	})

	// 获取操作日志列表
	const fetchLogList = async () => {
		try {
			const response = await fetch('http://172.31.24.89:8080/op/getloginlist')
			const data = await response.json()
			if (data.code === "1" || data.code === 1) {
				// 假设 data.data 是数组
				allData.value = data.data
			} else {
				ElMessage.error('获取日志列表失败：' + data.msg)
			}
		} catch (error : any) {
			ElMessage.error('请求错误：' + error.message)
		}
	}

	onMounted(() => {
		fetchLogList()
	})

	// 搜索方法：重置到第一页
	const searchLogs = () => {
		currentPage.value = 1
	}
</script>

<style scoped>
	.container {
		padding: 16px;
		border-radius: 12px;
	}

	.ph {
		margin-top: -8px;
		margin-bottom: 16px;
	}

	.toolbar {
		display: flex;
		align-items: center;
		margin-bottom: 16px;
	}

	.search-input {
		width: 200px;
		min-width: 110px;
	}

	.search-btn {
		margin-left: 12px;
	}

	.log-table {
		background: #ffffff;
		margin-top: 24px;
		margin-bottom: 12px;
	}

	.pagination {
		padding: 16px;
		display: flex;
	}
</style>