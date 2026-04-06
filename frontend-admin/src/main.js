import { createApp } from 'vue'
import App from './App.vue'
import { installErrorHandler } from './utils/errorHandler'
import logger from './utils/logger'

const app = createApp(App)

// 安装全局错误处理器
installErrorHandler(app)

app.mount('#app')

logger.info('App', '应用启动完成')
