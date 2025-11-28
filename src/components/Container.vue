<template>
	<el-container class="layout-container-demo">
		<el-aside>
			<el-scrollbar>
				<!-- 将 default-active 绑定为 activeMenu -->
				<el-menu active-text-color="#ffd04b" text-color="#fff" background-color="#545c64"
					:default-active="activeMenu" class="el-menu-vertical-demo" :collapse="isCollapse" @open="handleOpen"
					@close="handleClose" @select="handleSelect">
					<el-menu-item index="/order">
						<el-icon>
							<Operation />
						</el-icon>
						<template #title>订 单 管 理</template>
					</el-menu-item>
					<el-menu-item index="/address">
						<el-icon>
							<Notebook />
						</el-icon>
						<template #title>地 址 管 理</template>
					</el-menu-item>
					<el-menu-item index="/product">
						<el-icon>
							<Tickets />
						</el-icon>
						<template #title>商 品 管 理</template>
					</el-menu-item>
					<el-menu-item index="/user">
						<el-icon>
							<user />
						</el-icon>
						<template #title>用 户 管 理</template>
					</el-menu-item>
				</el-menu>
			</el-scrollbar>
		</el-aside>

		<el-container>
			<el-header>
				<div class="toolbar">
					<el-button type="info" @click="toggleCollapse" class="isCollapseButton">
						<el-icon v-if="isCollapse" class="isCollapseButton-state">
							<Expand />
						</el-icon>
						<el-icon v-else class="isCollapseButton-state">
							<Fold />
						</el-icon>
					</el-button>

					<div class="user">
						<el-avatar shape="square" :size="32" :src="'/Container/manager.png'" />
						<el-text class="mx-1">管理员: {{ adminName }}</el-text>
						<el-button type="danger" @click="LoginOut">
							<el-icon size="20px">
								<SwitchButton />
							</el-icon>
							&nbsp;退出
						</el-button>
					</div>
				</div>
			</el-header>

			<el-main>
				
				<router-view></router-view>
			</el-main>
		</el-container>
	</el-container>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useRouter, useRoute } from 'vue-router'

// 侧边栏折叠状态
const isCollapse = ref(false)

// 创建响应式变量存储管理员名称
const adminName = ref('')

// 获取 router 实例
const router = useRouter()
// 获取 route 实例
const route = useRoute()

// 将当前路由路径作为菜单选中项
const activeMenu = computed(() => route.path)

// 切换折叠状态
const toggleCollapse = () => {
	isCollapse.value = !isCollapse.value
}

// 处理菜单打开事件
const handleOpen = (key: string, keyPath: string[]) => {
	console.log('open:', key, keyPath)
}

// 处理菜单关闭事件
const handleClose = (key: string, keyPath: string[]) => {
	console.log('close:', key, keyPath)
}

// 监听菜单选中事件，根据 index 进行路由跳转
const handleSelect = (index: string, indexPath: string[]) => {
	console.log('select:', index, indexPath)
	router.push(index)
}

// 获取管理员信息
const fetchAdminInfo = async () => {
	try {
		const token = localStorage.getItem('token')
		const res = await axios.get('http://localhost:8080/account/get', {
			headers: {
				Authorization: `Bearer ${token}`
			}
		})

		if (res.data === '无效的授权头' || res.data === '无效的token') {
			router.push('/login')
		} else {
			adminName.value = res.data.name || res.data.username
		}
	} catch (error) {
		console.error('获取管理员信息失败:', error)
		router.push('/login')
	}
}

// 页面加载后获取管理员信息
onMounted(() => {
	fetchAdminInfo()
})

// 退出登录函数：清除用户数据并跳转到登录页
const LoginOut = () => {
	localStorage.removeItem('token')
	router.push('/login')
}
</script>


<style>
	.layout-container-demo {
		height: 100vh;
		background-color: rgb(218, 220, 222);
	}

	/* 侧边栏 */
	.el-aside {
		width: auto !important;
		border-radius: 8px;
		margin: 6px;
		background-color: rgb(84, 92, 100);
	}

	.el-menu {
		border-right: 0px !important;
		font-size: 16px;
	}

	.el-menu.el-menu--inline {
		background-color: rgb(77, 82, 91);
	}

	.el-menu--vertical {
		--el-transition-duration: 0.1s;
	}

	.el-menu-vertical-demo:not(.el-menu--collapse) {
		width: 200px;
		min-height: 400px;
	}

	/* 右半边 */
	.el-container.is-vertical {
		width: 200px;
		background-color: rgb(218, 220, 222);
	}

	/* header */
	.layout-container-demo .el-header {
		position: relative;
		background-color: white;
		color: var(--el-text-color-primary);
		height: 50px;
		border-radius: 6px;
		margin: 6px 6px 6px 0px;
		padding: 10px;
	}

	.isCollapseButton {
		padding: 8px !important;
	}

	.isCollapseButton-state {
		font-size: 20px !important;
	}

	.toolbar {
		display: flex;
		width: 100%;
	}

	.user {
		display: flex;
		margin-left: auto;
		gap: 10px;
	}

	/* 主体 */
	.layout-container-demo .el-main {
		padding: 10px;
		margin: 0px 6px 6px 0px;
		border-radius: 6px;
		background-color: white;
	}
</style>