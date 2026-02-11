import request from '../utils/request';

// 定义接口返回的数据结构
interface UserInfo {
  id: number;
  username: string;
  avatar: string;
}

// 定义请求参数的结构
interface LoginParams {
  email: string;
  password: string;
}

/**
 * @description 获取用户信息
 * request<UserInfo> 明确告诉 TS，这次请求成功后，data 字段里是 UserInfo 类型
 */
export const getUserInfoApi = () => {
  return request<UserInfo>({
    url: '/user/info',
    method: 'get'
  });
};

/**
 * @description 用户登录
 */
export const loginApi = (data: LoginParams) => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  });
};

/**
 * @description 获取用户路由信息
 */
export const getUserRoutesApi = () => {
  return request({
    url: '/menus/myRouters',
    method: 'get'
  });
};