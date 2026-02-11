import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { ElMessageBox } from 'element-plus';
// 1. 定义后端返回的标准响应结构 (根据后端给的格式修改)
interface Result<T = any> {
  code: number;
  message: string;
  data: T;
}

// 2. 创建类或实例 
const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  },
});

// 3. 请求拦截器
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('请求拦截器触发，token:', token);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('请求配置:', config);
    return config;
  },
  (error) => Promise.reject(error)
);

// 4. 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const { data } = response;
    console.log('响应拦截器触发，响应数据:', data);
    // 这里根据后端约定的状态码处理
    if (data.code == 200) {
      return data; //返回的是rusult中的data
    }else if(data.code == 401){
        ElMessageBox.alert('登录状态已过期，请重新登录', '提示', {
            confirmButtonText: '重新登录',
            type: 'warning',
        }).then(() => {
            // 清除本地存储的token等信息
            localStorage.removeItem('token');
            // 跳转到登录页面
            window.location.href = '/login';
        });
        return Promise.reject(new Error('登录状态已过期，请重新登录'));
    }else{
        console.error(data.message || 'Error');
        return Promise.reject(new Error(data.message || 'Error'));
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 5. 核心包装函数：支持泛型 T 以约束返回值的类型
const request = <T = any>(config: AxiosRequestConfig): Promise<Result<T>> => {
  return service.request(config);
};

export default request;