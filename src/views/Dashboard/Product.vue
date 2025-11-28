<template>
	<div class="container">
		<el-page-header @back="goBack" class="ph">
			<template #content>
				<span class="text-large font-600 mr-3"> 商品管理</span>
			</template>
		</el-page-header>

		<div class="toolbar">
			<el-input v-model="searchKeyword" placeholder="请输入商品名称或分类" class="search-input" clearable />
			<el-button type="primary" :icon="Search" @click="searchProducts" class="search-btn">
				搜索
			</el-button>
			<el-button type="primary" :icon="EditPen" @click="openAddDialog" class="add-btn">
				新增
			</el-button>
			<el-button type="primary" :icon="Download" @click="exportToExcel" class="export-btn">
				导出
			</el-button>
		</div>

		<!-- 商品表格 -->
		<el-table :data="pagedData" class="product-table" border>
			<el-table-column prop="name" label="名称" min-width="200" />
			<el-table-column label="图片" width="100" align="center">
				<template #default="scope">
					<view v-if="scope.row.imageUrl">
						<img :src="scope.row.imageUrl + '?t=' + Date.now()" alt="商品图片" style="width: 60px; height: 60px;" />
					</view>
					<view v-else="scope.row.imageUrl">
						<view>暂无图片</view>
					</view>
				</template>
			</el-table-column>
			<el-table-column prop="price" label="价格" width="100" align="center" />
			<el-table-column prop="cate" label="分类" width="120" align="center" />
			<el-table-column prop="stock" label="库存" width="80" align="center" />
			<el-table-column prop="sale_count" label="销量" width="80" align="center" />
			<el-table-column prop="description" label="描述" width="180" align="center" />
			<el-table-column prop="creat_time" label="创建时间" min-width="120" />
			<el-table-column prop="update_time" label="更新时间" min-width="120" />
			<el-table-column label="操作" min-width="240" align="center">
				<template #default="scope">
					<el-button type="info" @click="setPicture(scope.row)">
						图片
					</el-button>
					<el-button type="primary" @click="openEditDialog(scope.row)">修改</el-button>
					<el-button type="danger" @click="deleteProduct(scope.row)">
						删除
					</el-button>

				</template>
			</el-table-column>
		</el-table>

		<!-- 分页 -->
		<el-pagination class="pagination" background layout="total, sizes, prev, pager, next, jumper"
			:total="filteredData.length" v-model:current-page="currentPage" v-model:page-size="pageSize" />

		<!-- 新增/编辑对话框 -->
		<el-dialog :title="dialogTitle" v-model="dialogVisible" width="500px">
			<el-form :model="currentProduct" label-width="100px">
				<el-form-item label="名称">
					<el-input v-model="currentProduct.name" placeholder="请输入名称" />
				</el-form-item>
				<el-form-item label="价格">
					<el-input v-model="currentProduct.price" placeholder="请输入价格" />
				</el-form-item>
				<el-form-item label="分类">
					<el-input v-model="currentProduct.cate" placeholder="请输入分类" />
				</el-form-item>
				<el-form-item label="库存">
					<el-input v-model="currentProduct.stock" type="number" placeholder="请输入库存" />
				</el-form-item>
				<el-form-item label="销量">
					<el-input v-model="currentProduct.sale_count" type="number" placeholder="请输入销量" />
				</el-form-item>
				<el-form-item label="描述">
					<el-input type="textarea" v-model="currentProduct.description" placeholder="请输入描述" :rows="3" />
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="dialogVisible = false">取消</el-button>
				<el-button type="primary" @click="saveProduct">确定</el-button>
			</template>
		</el-dialog>
	</div>
</template>

<script lang="ts" setup>
	import { ref, onMounted, computed } from 'vue'
	import { useRouter } from 'vue-router'
	import { Search, EditPen, Download } from '@element-plus/icons-vue'
	import { ElMessage, ElMessageBox } from 'element-plus'
	import * as XLSX from 'xlsx'
	import { saveAs } from 'file-saver'

	interface Product {
		id ?: number
		name : string
		price : string
		cate : string
		description ?: string | null
		imageUrl ?: string | null
		stock : number
		sale_count : number
		creat_time ?: string
		update_time ?: string | null
	}

	const router = useRouter()
	const goBack = () => router.back()

	const searchKeyword = ref('')
	const allData = ref<Product[]>([])
	const currentPage = ref(1)
	const pageSize = ref(10)

	const filteredData = computed(() => {
		if (!searchKeyword.value) return allData.value
		return allData.value.filter(p =>
			p.name.includes(searchKeyword.value) ||
			p.cate.includes(searchKeyword.value)
		)
	})

	const pagedData = computed(() => {
		const start = (currentPage.value - 1) * pageSize.value
		return filteredData.value.slice(start, start + pageSize.value)
	})

	// 拉取商品列表
	const fetchProductList = async () => {
		try {
			const res = await fetch('http://localhost:8080/product/get')
			const data = await res.json()
			allData.value = data
		} catch (err : any) {
			ElMessage.error('获取商品列表失败：' + err.message)
		}
	}
	onMounted(fetchProductList)

	const searchProducts = () => {
		currentPage.value = 1
	}

	const dialogVisible = ref(false)
	const dialogTitle = ref('')
	const currentProduct = ref<Partial<Product>>({})
	const isEditMode = ref(false)

	const openAddDialog = () => {
		dialogTitle.value = '新增商品'
		currentProduct.value = { name: '', price: '', cate: '', stock: 0, sale_count: 0 }
		isEditMode.value = false
		dialogVisible.value = true
	}

	const openEditDialog = (row : Product) => {
		dialogTitle.value = '编辑商品'
		currentProduct.value = { ...row }
		isEditMode.value = true
		dialogVisible.value = true
	}

	const saveProduct = async () => {
		if (
			!currentProduct.value.name ||
			!currentProduct.value.price ||
			!currentProduct.value.cate
		) {
			ElMessage.warning('请填写商品名称、价格和分类')
			return
		}
		try {
			const url = isEditMode.value
				? 'http://localhost:8080/product/update'
				: 'http://localhost:8080/product/add'
			const method = isEditMode.value ? 'PUT' : 'POST'
			const resp = await fetch(url, {
				method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(currentProduct.value)
			})
			const result = await resp.json()
			if (result.code === 1) {
				ElMessage.success(isEditMode.value ? '修改成功' : '添加成功')
				dialogVisible.value = false
				await fetchProductList()
			} else {
				ElMessage.error((isEditMode.value ? '修改' : '添加') + '失败：' + result.msg)
			}
		} catch (err : any) {
			ElMessage.error('请求失败：' + err.message)
		}
	}

	const deleteProduct = async (row : Product) => {
		try {
			await ElMessageBox.confirm(
				`确认删除商品 ${row.name}？`,
				'提示',
				{ confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
			)
			const resp = await fetch(`http://localhost:8080/product/delete?id=${row.id}`, {
				method: 'DELETE'
			})
			const result = await resp.json()
			if (result.code === 1) {
				ElMessage.success('删除成功')
				await fetchProductList()
			} else {
				ElMessage.error('删除失败：' + result.msg)
			}
		} catch {
			ElMessage.info('已取消删除')
		}
	}

	const exportToExcel = () => {
		const ws = XLSX.utils.json_to_sheet(filteredData.value)
		const wb = XLSX.utils.book_new()
		XLSX.utils.book_append_sheet(wb, ws, 'Products')
		const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
		saveAs(new Blob([wbout], { type: 'application/octet-stream' }), '商品列表.xlsx')
	}

	const setPicture = (row : Product) => {
		const input = document.createElement('input')
		input.type = 'file'
		input.accept = 'image/*'

		input.onchange = async () => {
			const file = input.files?.[0]
			if (!file) {
				ElMessage.warning('未选择文件')
				return
			}

			const formData = new FormData()
			formData.append('id', String(row.id))  // 商品ID
			formData.append('file', file)          // 图片文件
			formData.append('name', row.name)

			try {
				const res = await fetch('https://www.zhangchengwei.cn/product/uploadImage', {
					method: 'POST',
					body: formData,
				})

				const result = await res.json()
				if (result.code === 1) {
					ElMessage.success('上传成功')
					await fetchProductList()
				} else {
					ElMessage.error('上传失败：' + result.msg)
				}
			} catch (err : any) {
				ElMessage.error('请求失败：' + err.message)
			}
		}

		input.click() // 触发选择文件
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

	.product-table {
		margin-top: 24px;
		background: #fff;
	}

	.pagination {
		padding: 16px;
		text-align: left;
	}

	.dialog-footer {
		text-align: right;
	}
</style>