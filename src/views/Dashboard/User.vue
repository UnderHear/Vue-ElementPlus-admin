<template>
	<div class="container">
		<el-page-header @back="goBack" class="ph">
			<template #content>
				<span class="text-large font-600 mr-3"> 用户管理</span>
			</template>
		</el-page-header>

		<div class="toolbar">
			<el-input v-model="searchKeyword" placeholder="请输入关键字" class="search-input" clearable />
			<el-button type="primary" :icon="Search" @click="searchUsers" class="search-btn">搜索</el-button>
			<el-button type="primary" :icon="EditPen" @click="openAddDialog" class="add-btn">新增</el-button>
			<el-button type="primary" :icon="Download" @click="exportToExcel" class="export-btn">导出</el-button>
		</div>

		<!-- 用户表格 -->
		<el-table :data="pagedData" class="user-table" border>
			<el-table-column prop="username" label="用户名" min-width="160" align="center" />
			<el-table-column prop="name" label="姓名" min-width="100" align="center" />
			<el-table-column prop="password" label="密码" min-width="160" align="center" />
			<el-table-column label="操作" min-width="180" align="center">
				<template #default="scope">
					<el-button type="primary" @click="openEditDialog(scope.row)">修改</el-button>
					<el-button type="danger" @click="deleteUser(scope.row)">删除</el-button>
				</template>
			</el-table-column>
		</el-table>

		<!-- 分页组件 -->
		<el-pagination class="pagination" background layout="total, sizes, prev, pager, next, jumper"
			:total="filteredData.length" v-model:current-page="currentPage" v-model:page-size="pageSize" />

		<!-- 编辑/新增用户对话框 -->
		<el-dialog :title="dialogTitle" v-model="dialogVisible" class="dialog-style" width="400">
			<el-form :model="currentUser" label-width="80px">
				<el-form-item label="用户名">
					<el-input v-model="currentUser.username" placeholder="请输入用户名" :disabled="isEditMode" />
				</el-form-item>
				<el-form-item label="姓名">
					<el-input v-model="currentUser.name" placeholder="请输入姓名" />
				</el-form-item>
				<el-form-item label="密码">
					<el-input v-model="currentUser.password" placeholder="请输入密码" show-password />
				</el-form-item>
			</el-form>
			<template #footer>
				<div class="dialog-footer">
					<el-button @click="dialogVisible = false">取消</el-button>
					<el-button type="primary" @click="saveUser">确定</el-button>
				</div>
			</template>
		</el-dialog>
	</div>
</template>

<script lang="ts" setup>
	import { ref, onMounted, computed } from 'vue'
	import { Search, EditPen, Download } from '@element-plus/icons-vue'
	import * as XLSX from 'xlsx'
	import { saveAs } from 'file-saver'
	import { useRouter } from 'vue-router'
	import { ElMessage, ElMessageBox } from 'element-plus'

	interface User {
		username : string
		password : string
		name : string
	}

	const router = useRouter()
	const goBack = () => router.back()

	const searchKeyword = ref('')
	const allData = ref<User[]>([])
	const currentPage = ref(1)
	const pageSize = ref(10)

	const filteredData = computed(() => {
		if (!searchKeyword.value) return allData.value
		return allData.value.filter(u =>
			u.username.includes(searchKeyword.value) || u.name.includes(searchKeyword.value)
		)
	})

	const pagedData = computed(() => {
		const start = (currentPage.value - 1) * pageSize.value
		return filteredData.value.slice(start, start + pageSize.value)
	})

	const fetchUserList = async () => {
		try {
			const res = await fetch('http://localhost:8080/account/getAll')
			const data = await res.json()
			allData.value = data
		} catch (error : any) {
			ElMessage.error('获取用户列表失败：' + error.message)
		}
	}

	onMounted(fetchUserList)

	const searchUsers = () => {
		currentPage.value = 1
	}

	const dialogVisible = ref(false)
	const dialogTitle = ref('')
	const currentUser = ref<Partial<User>>({})
	const isEditMode = ref(false)

	const openAddDialog = () => {
		dialogTitle.value = '新增用户'
		currentUser.value = {}
		isEditMode.value = false
		dialogVisible.value = true
	}

	const openEditDialog = (row : User) => {
		dialogTitle.value = '编辑用户'
		currentUser.value = { ...row }
		isEditMode.value = true
		dialogVisible.value = true
	}

	const saveUser = async () => {
		if (!currentUser.value.username || !currentUser.value.password || !currentUser.value.name) {
			ElMessage.warning('请填写完整信息')
			return
		}

		try {
			const url = isEditMode.value
				? 'http://localhost:8080/account/update'
				: 'http://localhost:8080/account/add'

			const method = isEditMode.value ? 'PUT' : 'POST'

			const response = await fetch(url, {
				method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(currentUser.value)
			})

			const data = await response.json()
			if (data.code === 1) {
				ElMessage.success(isEditMode.value ? '修改成功' : '添加成功')
				dialogVisible.value = false
				fetchUserList()
			} else {
				ElMessage.error((isEditMode.value ? '修改' : '添加') + '失败：' + data.msg)
			}
		} catch (error : any) {
			ElMessage.error('请求错误：' + error.message)
		}
	}

	const deleteUser = async (row : User) => {
		try {
			await ElMessageBox.confirm(
				`确认删除用户 ${row.username}？`,
				'提示',
				{
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning',
				}
			)

			const response = await fetch(`http://localhost:8080/account/delete?username=${row.username}`, {
				method: 'DELETE',
			})

			const data = await response.json()
			if (data.code === 1) {
				ElMessage.success('删除成功')
				fetchUserList()
			} else {
				ElMessage.error('删除失败：' + data.msg)
			}
		} catch {
			ElMessage.info('已取消删除')
		}
	}

	const exportToExcel = () => {
		const worksheet = XLSX.utils.json_to_sheet(filteredData.value)
		const workbook = XLSX.utils.book_new()
		XLSX.utils.book_append_sheet(workbook, worksheet, 'Users')
		const wbout = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
		saveAs(new Blob([wbout], { type: 'application/octet-stream' }), '用户列表.xlsx')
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

	.export-btn {
		margin-left: 12px;
	}

	.user-table {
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