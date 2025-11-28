import {
	createRouter,
	createWebHistory
} from 'vue-router'
import Login from '../views/Login.vue'
import Container from '../components/Container.vue'
import LogsAccount from '../views/Dashboard/Log/LogsAccount.vue'
import LogsProduct from '../views/Dashboard/Log/LogsProduct.vue'
import LogsLogin from '../views/Dashboard/Log/LogsLogin.vue'
import LogsConfig from '../views/Dashboard/Log/LogsConfig.vue'
import Order from '../views/Dashboard/Order.vue'
import Address from '../views/Dashboard/Address.vue'
import Product from '../views/Dashboard/Product.vue'
import User from '../views/Dashboard/User.vue'

const routes = [{
		path: '/',
		redirect: '/login' // 默认重定向到登录页
	},
	{
		path: '/login',
		component: Login
	},
	{
		path: '/',
		component: Container, // Container 为布局组件，包含侧边栏、头部和 router-view
		children: [
			{
				path: 'logs/account',
				component: LogsAccount,
				meta: {
					requiresAuth: true
				}
			},
			{
				path: 'logs/product',
				component: LogsProduct,
				meta: {
					requiresAuth: true
				}
			},
			{
				path: 'logs/login',
				component: LogsLogin,
				meta: {
					requiresAuth: true
				}
			},
			{
				path: 'logs/config',
				component: LogsConfig,
				meta: {
					requiresAuth: true
				}
			},
			{
				path: 'order',
				component: Order,
				meta: {
					requiresAuth: true
				}
			},
			{
				path: 'address',
				component: Address,
				meta: {
					requiresAuth: true
				}
			},
			{
				path: 'product',
				component: Product,
				meta: {
					requiresAuth: true
				}
			},
			{
				path: 'user',
				component: User,
				meta: {
					requiresAuth: true
				}
			}
		]
	}
]

const router = createRouter({
	history: createWebHistory(),
	routes
})

// 路由守卫：检查登录状态
router.beforeEach((to, from, next) => {
	const isAuthenticated = localStorage.getItem('token') // 获取本地存储的用户信息
	if (to.meta.requiresAuth && !isAuthenticated) {
		next('/login')
	} else {
		next()
	}
})

export default router