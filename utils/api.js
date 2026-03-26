// App({
//   globalData: {
//     // 飞书应用配置（实际项目中应从安全存储获取）
//     appConfig: {
//       appId: "cli_a917ef5096b9dbcb",
//       appSecret: "tm35HzWYNQKadfgpiBuN8eCzYwg2YaPX"
//     },
//     // 多维表格配置
//     baseConfig: {
//       appToken: "Q2zjbqKYsaHqOGskudycQXuwnTf", // 内置的多维表格token
//       tableId: "tblsGLoq9tGUQeto" // 默认表格ID
//     },
//     accessToken: "",
//     tokenExpireTime: 0
//   },

// 飞书API工具函数
const API_BASE = 'https://open.feishu.cn/open-apis';

// 获取表格记录（同步方式，使用回调）
const getTableRecords = (appToken, tableId, accessToken, pageSize = 500, callback) => {
  const url = `${API_BASE}/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_size=${pageSize}`;
  
  tt.request({
    url: url,
    method: 'GET',
    header: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    success: (res) => {
      if (res.statusCode === 200 && res.data && res.data.code === 0) {
        const data = res.data.data;
        let allRecords = data.items || [];
        
        // 处理分页
        if (data.has_more && data.page_token) {
          // 如果有更多数据，递归获取
          getNextPageRecords(appToken, tableId, accessToken, data.page_token, allRecords, callback);
        } else {
          callback(null, allRecords);
        }
      } else {
        callback(new Error('获取数据失败'), null);
      }
    },
    fail: (err) => {
      callback(err, null);
    }
  });
};

// 获取下一页记录
const getNextPageRecords = (appToken, tableId, accessToken, pageToken, currentRecords, callback) => {
  const url = `${API_BASE}/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_size=500&page_token=${pageToken}`;
  
  tt.request({
    url: url,
    method: 'GET',
    header: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    success: (res) => {
      if (res.statusCode === 200 && res.data && res.data.code === 0) {
        const data = res.data.data;
        const newRecords = [...currentRecords, ...(data.items || [])];
        
        if (data.has_more && data.page_token) {
          // 继续获取下一页
          getNextPageRecords(appToken, tableId, accessToken, data.page_token, newRecords, callback);
        } else {
          callback(null, newRecords);
        }
      } else {
        callback(new Error('获取下一页数据失败'), null);
      }
    },
    fail: (err) => {
      callback(err, null);
    }
  });
};

// 搜索表格记录
const searchTableRecords = (appToken, tableId, accessToken, searchParams, callback) => {
  const url = `${API_BASE}/bitable/v1/apps/${appToken}/tables/${tableId}/records/search`;
  
  tt.request({
    url: url,
    method: 'POST',
    header: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    data: searchParams,
    success: (res) => {
      if (res.statusCode === 200 && res.data && res.data.code === 0) {
        callback(null, res.data.data.items || []);
      } else {
        callback(new Error('搜索失败'), null);
      }
    },
    fail: (err) => {
      callback(err, null);
    }
  });
};

module.exports = {
  getTableRecords,
  searchTableRecords
};