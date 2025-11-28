<template>
	<div class="container">
		<el-page-header @back="goBack" class="ph">
			<template #content>
				<span class="text-large font-600 mr-3"> 地址管理</span>
			</template>
		</el-page-header>

		<div class="toolbar">
			<el-input v-model="searchKeyword" placeholder="请输入用户名或收货人姓名" class="search-input" clearable />
			<el-button type="primary" :icon="Search" @click="searchAddresses" class="search-btn">搜索</el-button>
			<el-button type="primary" :icon="EditPen" @click="openAddDialog" class="add-btn">新增</el-button>
		</div>

		<!-- 地址表格 -->
		<el-table :data="pagedData" class="address-table" border>
			<el-table-column prop="username" label="用户名" min-width="160" align="center" />
			<el-table-column prop="address_name" label="收货人姓名" min-width="160" align="center" />
			<el-table-column prop="address_telephone" label="收货电话" min-width="160" align="center" />
			<el-table-column prop="address" label="详细地址" min-width="160" align="center" />
			<el-table-column label="操作" min-width="180" align="center">
				<template #default="scope">
					<el-button type="primary" @click="openEditDialog(scope.row)">修改</el-button>
					<el-button type="danger" @click="deleteAddress(scope.row)">删除</el-button>
				</template>
			</el-table-column>
		</el-table>

		<!-- 分页组件 -->
		<el-pagination class="pagination" background layout="total, sizes, prev, pager, next, jumper"
			:total="filteredData.length" v-model:current-page="currentPage" v-model:page-size="pageSize" />

		<!-- 编辑/新增地址对话框 -->
		<el-dialog :title="dialogTitle" v-model="dialogVisible" class="dialog-style" width="400">
			<el-form :model="currentAddress" label-width="80px">
				<el-form-item label="用户名">
					<el-input v-model="currentAddress.username" placeholder="请输入用户名" />
				</el-form-item>
				<el-form-item label="收货姓名">
					<el-input v-model="currentAddress.address_name" placeholder="请输入收货人姓名" />
				</el-form-item>
				<el-form-item label="收货电话">
					<el-input v-model="currentAddress.address_telephone" placeholder="请输入收货电话" />
				</el-form-item>
				<el-form-item label="详细地址">
					<el-input v-model="currentAddress.address" placeholder="请输入详细地址" />
				</el-form-item>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button @click="dialogVisible = false">取消</el-button>
					<el-button type="primary" @click="saveAddress">确定</el-button>
				</div>
			</template>
		</el-dialog>
	</div>
</template>

<script lang="ts" setup>
	import { ref, onMounted, computed } from 'vue'
	import { Search, EditPen } from '@element-plus/icons-vue'
	import { ElMessage, ElMessageBox } from 'element-plus'
	import { useRouter } from 'vue-router'

	const router = useRouter()
	const goBack = () => router.back()

	interface Address {
		id : number
		username : string
		address_name : string
		address_telephone : string
		address : string
	}

	const searchKeyword = ref('')
	const allData = ref<Address[]>([])

	const currentPage = ref(1)
	const pageSize = ref(10)

	const filteredData = computed(() => {
		if (!searchKeyword.value) return allData.value
		return allData.value.filter(addr =>
			addr.username.includes(searchKeyword.value) ||
			addr.address_name.includes(searchKeyword.value)
		)
	})

	const pagedData = computed(() => {
		const start = (currentPage.value - 1) * pageSize.value
		return filteredData.value.slice(start, start + pageSize.value)
	})

	// 获取地址列表
	const fetchAddressList = async () => {
		try {
			const res = await fetch('http://localhost:8080/address/getAll')
			const data = await res.json()
			allData.value = data
		} catch (error : any) {
			ElMessage.error('获取地址列表失败：' + error.message)
		}
	}

	onMounted(fetchAddressList)

	const searchAddresses = () => {
		currentPage.value = 1
	}

	const dialogVisible = ref(false)
	const dialogTitle = ref('')
	const currentAddress = ref<Partial<Address>>({})

	// 打开新增对话框
	const openAddDialog = () => {
		dialogTitle.value = '新增地址'
		currentAddress.value = {}
		dialogVisible.value = true
	}

	// 打开编辑对话框
	const openEditDialog = (row : Address) => {
		dialogTitle.value = '编辑地址'
		currentAddress.value = { ...row }
		dialogVisible.value = true
	}

	const saveAddress = async () => {
		if (!currentAddress.value.username || !currentAddress.value.address_name || !currentAddress.value.address_telephone || !currentAddress.value.address) {
			ElMessage.warning('请填写完整信息')
			return
		}

		try {
			const isEdit = allData.value.some(addr => addr.id === currentAddress.value.id)

			const url = isEdit
				? 'http://localhost:8080/address/update'
				: 'http://localhost:8080/address/add'

			const method = isEdit ? 'PUT' : 'POST'

			const response = await fetch(url, {
				method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(currentAddress.value)
			})

			const data = await response.json()
			if (data.code === 1) {
				ElMessage.success(isEdit ? '修改成功' : '添加成功')
				dialogVisible.value = false
				fetchAddressList()
			} else {
				ElMessage.error((isEdit ? '修改' : '添加') + '失败：' + data.msg)
			}
		} catch (error : any) {
			ElMessage.error('请求错误：' + error.message)
		}
	}

	// 删除地址
	const deleteAddress = async (row : Address) => {
		try {
			await ElMessageBox.confirm(
				`确认删除地址 ${row.address_name}？`,
				'提示',
				{
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning',
				}
			)

			const response = await fetch(`http://localhost:8080/address/delete?id=${row.id}`, {
				method: 'DELETE',
			})

			const data = await response.json()
			if (data.code === 1) {
				ElMessage.success('删除成功')
				fetchAddressList()
			} else {
				ElMessage.error('删除失败：' + data.msg)
			}
		} catch (err) {
			ElMessage.info('已取消删除')
		}
	}
</script>

<style scoped>
	.container {
		padding: 16px;
	}

	.ph {

		margin-bottom: 16px;
	}

	.toolbar {
		display: flex;
		align-items: center;
	}

	.search-input {
		width: 200px;
	}

	.search-btn {
		margin-left: 12px;
	}

	.add-btn {
		margin-left: auto;
	}

	.address-table {
		margin-top: 24px;
		margin-bottom: 12px;
		background: #fff;
	}

	.pagination {
		padding: 16px;
		display: flex;
		justify-content: flex-start;
	}

	.dialog-footer {
		display: flex;
		justify-content: flex-end;
		gap: 12px;
	}
</style>