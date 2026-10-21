import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

const request = axios.create({
    baseURL: "/api",
    timeout: 10000,
    withCredentials: true // 允许跨域携带 Cookie
})

request.interceptors.request.use((config) => {
    return config
})

// 统一处理未授权（清理状态、提示、跳转）
const handleUnauthorized = (message = '登录已过期，请重新登录') => {
    const currentPath = router.currentRoute.value.path;

    // 防止在登录页死循环
    if (currentPath !== '/login') {
        // 如果后续有需要，在这里清理 Pinia 里的用户信息
        // const authStore = useAuthStore();
        // authStore.clearUserInfo(); 

        ElMessage.error(message)
        router.replace('/login');
    }
}

request.interceptors.response.use(
    (res) => {
        const { code, message, data } = res.data;

        // 业务成功，直接剥离外衣返回核心数据
        if (code === 200) {
            return data;
        }

        // 业务报错：401（未登录或过期）
        if (code === 401) {
            handleUnauthorized(message);
            return Promise.reject(res.data);
        }

        // 业务报错：其他情况（如密码错误、验证码错误）
        ElMessage.error(message || "请求失败");
        return Promise.reject(res.data);
    },
    (err) => {
        // 网络层报错：HTTP 401
        if (err.response?.status === 401) {
            handleUnauthorized(err.response?.data?.message);
            return Promise.reject(err);
        }

        // 网络层报错：其他情况（404、500、断网等）
        const errorMessage = err.response?.data?.message || err.message || "网络请求异常";
        ElMessage.error(errorMessage);
        return Promise.reject(err);
    }
)

export default request