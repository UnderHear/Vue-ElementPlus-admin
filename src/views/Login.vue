<template>
	<div class="login-container">
		<div class="login-layout">
			<el-card class="login-card">
				<h2 class="login-title">Admin Login</h2>
				<el-form>
					<el-form-item>
						<el-input size="large" v-model="username" placeholder="Username">
							<template #prefix>
								<el-icon size="18px">
									<User />
								</el-icon>
							</template>
						</el-input>
					</el-form-item>
					<el-form-item>
						<el-input size="large" v-model="password" placeholder="Password" show-password>
							<template #prefix>
								<el-icon size="18px">
									<Key />
								</el-icon>
							</template>
						</el-input>
					</el-form-item>
					<el-form-item>
						<el-button size="large" type="primary" class="login-btn" @click="login">Log In</el-button>
					</el-form-item>
					<div style="color: red; text-align: center;">{{ errorMessage }}</div>
				</el-form>
			</el-card>
		</div>

		<div class="login-help">
			<el-tooltip placement="top">
				<template #content>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;忘记管理员账户？<br />&nbsp;&nbsp;请联系网站维护人员！</template>
				<el-button style="color:gray;" :icon="Search" text disabled>
					<el-icon size="18px"><QuestionFilled /></el-icon>&nbsp;HELP
				</el-button>
			</el-tooltip>
		</div>
	</div>
</template>


<script>
	import { ref } from 'vue'
	import axios from 'axios'
	import router from '../router'
	
	export default {
	  setup() {
	    const username = ref('')
	    const password = ref('')
	    const errorMessage = ref('')
	
	    const login = async () => {
	      if (!username.value || !password.value) {
	        errorMessage.value = '请输入账号和密码'
	        return
	      }
	
	      try {
	        const res = await axios.post('http://localhost:8080/account/login', {
	          username: username.value,
	          password: password.value
	        })
	
	        if (res.data.status === 'success') {
	          localStorage.setItem('token', res.data.token)
	          router.push('/product');
	        } else {
	          errorMessage.value = res.data.message
	        }
	      } catch (error) {
	        errorMessage.value = '与服务器间通讯产生问题'
	      } 
	    }
	
	    return {
	      username,
	      password,
	      errorMessage,
		  login,
	    }
	  }
	}

</script>


<style>
	.login-container {
		height: 100vh;
		min-height: 400px;
		background-color: #F5F5F6;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-direction: column;
	}

	.login-layout {
		display: flex;
		align-items: center;
		flex: 1;

	}

	.login-card {
		width: 360px;
		padding: 30px;
		border-radius: 8px !important;
		box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
		background: #fff;
		height: 280px;
	}

	.el-input input:-webkit-autofill {
		-webkit-box-shadow: 0 0 0px 1000px white inset !important;
		background-color: transparent !important;
		-webkit-text-fill-color: #333 !important;
	}

	.login-title {
		text-align: center;
		margin-top: 0px;
		margin-bottom: 40px;
		font-size: 20px;
		font-weight: bold;
		color: #333;
	}

	input:-webkit-autofill {
		background-color: transparent !important;
		-webkit-box-shadow: 0 0 0px 1000px white inset !important;
		-webkit-text-fill-color: #333 !important;
	}

	.has-autofill input {
		background-color: white !important;
		/* 让 autofill 颜色恢复正常 */
	}


	.login-btn {
		width: 100%;
	}

	.login-help {
		height: 50px;
	}
</style>