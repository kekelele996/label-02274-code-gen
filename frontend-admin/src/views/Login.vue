<template>
  <div class="login-page">
    <div class="login-card">
      <h1>甘特图项目管理</h1>
      <p class="subtitle">
        纯 Vue 实现的甘特图系统
      </p>

      <div class="form-item">
        <label>用户名</label>
        <input
          v-model="username"
          type="text"
          placeholder="请输入用户名"
          @keyup.enter="handleLogin"
        >
      </div>

      <div class="form-item">
        <label>密码</label>
        <input
          v-model="password"
          type="password"
          placeholder="请输入密码"
          @keyup.enter="handleLogin"
        >
      </div>

      <button class="login-btn" @click="handleLogin">
        登 录
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from '@/router'

const router = useRouter()
const username = ref('')
const password = ref('')

const handleLogin = () => {
  if (!username.value || !password.value) {
    window.$message?.warning('请输入用户名和密码')
    return
  }

  // 简单验证
  if ((username.value === 'admin' && password.value === 'admin123') ||
    (username.value === 'user' && password.value === 'user123')) {
    localStorage.setItem('user', JSON.stringify({ username: username.value }))
    window.$message?.success('登录成功')
    router.push('/dashboard')
  } else {
    window.$message?.error('用户名或密码错误')
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-card {
  width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

h1 {
  margin: 0 0 8px;
  font-size: 24px;
  color: #303133;
  text-align: center;
}

.subtitle {
  margin: 0 0 32px;
  font-size: 14px;
  color: #909399;
  text-align: center;
}

.form-item {
  margin-bottom: 20px;
}

.form-item label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
}

.form-item input {
  width: 100%;
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-item input:focus {
  outline: none;
  border-color: #409eff;
}

.login-btn {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 6px;
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.2s;
}

.login-btn:hover {
  opacity: 0.9;
}

.hint {
  margin-top: 24px;
  text-align: center;
  font-size: 12px;
  color: #909399;
}

.hint p {
  margin: 4px 0;
}
</style>
