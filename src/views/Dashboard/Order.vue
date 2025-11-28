<template>
	<div class="container">
		<el-page-header @back="goBack" class="ph">
			<template #content>
				<span class="text-large font-600 mr-3"> 订单管理</span>
			</template>
		</el-page-header>

		<div class="toolbar">
			<el-input v-model="searchKeyword" placeholder="请输入用户名或订单号" class="search-input" clearable />
			<el-button type="primary" :icon="Search" @click="searchOrders" class="search-btn">搜索</el-button>
			<el-button type="primary" :icon="Download" @click="exportToExcel" class="export-btn">导出</el-button>
		</div>

		<!-- 订单表格 -->
		<el-table :data="pagedData" border class="order-table">
			<el-table-column prop="orderNumber" label="订单号" min-width="120" />
			<el-table-column prop="username" label="用户名" width="100" align="center"/>
			<el-table-column prop="status" label="状态" width="100" align="center"/>
			<el-table-column label="商品信息" width="100" align="center">
				<template #default="scope">
					<el-button type="text" @click="showDetails(scope.row)">详情</el-button>
				</template>
			</el-table-column>
			<el-table-column prop="total_price" label="总价" width="100" />
			<el-table-column prop="address_name" label="收货人" width="120" />
			<el-table-column prop="address_telephone" label="电话" width="140" />
			<el-table-column prop="address" label="地址" min-width="200" />
			<el-table-column prop="create_time" label="下单时间" min-width="160" />
			
			<el-table-column label="操作" min-width="180" align="center">
				<template #default="scope">
					<el-button type="primary" @click="openEditDialog(scope.row)">修改</el-button>
					<el-button type="danger" @click="deleteOrder(scope.row)">删除</el-button>
				</template>
			</el-table-column>
		</el-table>

		<el-pagination class="pagination" background layout="total, sizes, prev, pager, next, jumper"
			:total="filteredData.length" v-model:current-page="currentPage" v-model:page-size="pageSize" />

		<!-- 商品详情对话框 -->
		<el-dialog :title="'订单 ' + detailOrder.orderNumber + ' 商品详情'" v-model="detailVisible" width="600px">
			<el-table :data="detailProducts" border style="width:100%">
				<el-table-column prop="name" label="名称" />
				<el-table-column label="图片" width="100" align="center">
				  <template #default="scope">
				    <img :src="scope.row.imageUrl" alt="商品图片" style="width: 60px; height: 60px;" />
				  </template>
				</el-table-column>
				<el-table-column prop="count" label="数量" width="80" />
				<el-table-column prop="price" label="单价" width="100" />
				<el-table-column prop="cate" label="分类" width="100" />
			</el-table>
			<template #footer>
				<el-button @click="detailVisible = false">关闭</el-button>
			</template>
		</el-dialog>

		<!-- 修改对话框 -->
		<el-dialog :title="'修改订单 ' + editOrder.orderNumber" v-model="editVisible" width="500px">
			<el-form :model="editForm" label-width="120px">
				<el-form-item label="总价">
					<el-input v-model="editForm.total_price" />
				</el-form-item>
				<el-form-item label="收货人">
					<el-input v-model="editForm.address_name" />
				</el-form-item>
				<el-form-item label="电话">
					<el-input v-model="editForm.address_telephone" />
				</el-form-item>
				<el-form-item label="地址">
					<el-input v-model="editForm.address" />
				</el-form-item>
				<el-form-item label="下单时间">
					<el-input v-model="editForm.create_time" />
				</el-form-item>
				<el-form-item label="状态">
					<el-select v-model="editForm.status" placeholder="请选择状态">
						<el-option v-for="s in statuses" :key="s" :label="s" :value="s" />
					</el-select>
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="editVisible = false">取消</el-button>
				<el-button type="primary" @click="saveEdit">保存</el-button>
			</template>
		</el-dialog>
	</div>
</template>

<script lang="ts" setup>
	import { ref, onMounted, computed } from 'vue'
	import { useRouter } from 'vue-router'
	import { Search, Download } from '@element-plus/icons-vue'
	import { ElMessage } from 'element-plus'
	import * as XLSX from 'xlsx'
	import { saveAs } from 'file-saver'
	import { ElMessageBox } from 'element-plus'

	interface Order {
		id : number
		username : string
		products : string
		total_price : number
		address_name : string
		address_telephone : string
		address : string
		create_time : string
		orderNumber : string
		status : string
	}

	const router = useRouter()
	const goBack = () => router.back()

	// 数据与分页
	const allData = ref<Order[]>([])
	const searchKeyword = ref('')
	const currentPage = ref(1)
	const pageSize = ref(10)

	const filteredData = computed(() => {
		if (!searchKeyword.value) return allData.value
		return allData.value.filter(o =>
			o.username.includes(searchKeyword.value) ||
			o.orderNumber.includes(searchKeyword.value)
		)
	})
	const pagedData = computed(() => {
		const start = (currentPage.value - 1) * pageSize.value
		return filteredData.value.slice(start, start + pageSize.value)
	})

	const fetchOrders = async () => {
		try {
			const res = await fetch('http://localhost:8080/order/getAll')
			allData.value = await res.json()
		} catch (e : any) {
			ElMessage.error('获取订单失败：' + e.message)
		}
	}
	onMounted(fetchOrders)

	const searchOrders = () => { currentPage.value = 1 }

	// 导出
	const exportToExcel = () => {
		const ws = XLSX.utils.json_to_sheet(filteredData.value)
		const wb = XLSX.utils.book_new()
		XLSX.utils.book_append_sheet(wb, ws, 'Orders')
		const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
		saveAs(new Blob([wbout], { type: 'application/octet-stream' }), '订单列表.xlsx')
	}

	// 详情弹框
	const detailVisible = ref(false)
	const detailOrder = ref<Order>({} as Order)
	const detailProducts = ref<any[]>([])
	const showDetails = (order : Order) => {
		detailOrder.value = order
		try {
			detailProducts.value = JSON.parse(order.products)
		} catch {
			detailProducts.value = []
		}
		detailVisible.value = true
	}

	// 修改弹框
	const editVisible = ref(false)
	const editOrder = ref<Order>({} as Order)
	const editForm = ref<Partial<Order>>({})
	const statuses = ['全部', '待付款', '待发货', '待收货', '待评价','已评价']

	const openEditDialog = (order : Order) => {
		editOrder.value = order
		editForm.value = {
			total_price: order.total_price,
			address_name: order.address_name,
			address_telephone: order.address_telephone,
			address: order.address,
			create_time: order.create_time,
			status: order.status
		}
		editVisible.value = true
	}

	const saveEdit = async () => {
		try {
			const body = { id: editOrder.value.id, ...editForm.value }
			const res = await fetch('http://localhost:8080/order/update', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body)
			})
			const data = await res.json()
			if (data.code === 1) {
				ElMessage.success('修改成功')
				editVisible.value = false
				fetchOrders()
			} else {
				ElMessage.error('修改失败：' + data.msg)
			}
		} catch (e : any) {
			ElMessage.error('请求失败：' + e.message)
		}
	}
	
	const deleteOrder = async (order: Order) => {
	  try {
	    await ElMessageBox.confirm(
	      `确认删除订单 ${order.orderNumber}？`,
	      '提示',
	      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
	    )
	    const resp = await fetch(`http://localhost:8080/order/delete?id=${order.id}`, {
	      method: 'DELETE'
	    })
	    const result = await resp.json()
	    if (result.code === 1) {
	      ElMessage.success('删除成功')
	      await fetchOrders()
	    } else {
	      ElMessage.error('删除失败：' + result.msg)
	    }
	  } catch {
	    ElMessage.info('已取消删除')
	  }
	}
</script>

<style scoped>
	.container {
		padding: 16px
	}

	.ph {
		margin-bottom: 16px
	}

	.toolbar {
		display: flex;
		align-items: center;
	}

	.search-input {
		width: 200px
	}

	.search-btn {
		margin-left: 12px
	}

	.export-btn {
		margin-left: auto
	}

	.order-table {
		margin-top: 24px;
		background: #fff
	}

	.pagination {
		padding: 16px;
		text-align: left
	}

	.dialog-footer {
		text-align: right
	}
</style>