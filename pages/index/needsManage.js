// overview.js - 纯工具模块，不包含Page声明

const app = getApp();

// utils/api.js

// 假设已获得访问多维表格的权限
// 定义获取表格数据的函数
function fetchBitableData(useCache = true) {
  const appToken = "Q2zjbqKYsaHqOGskudycQXuwnTf";
  const tableId = "tblElYjul52RdruA";
  
  // 定义字段映射（根据您的表格结构修改）
  const fieldMapping = {
    // 示例：将飞书表格字段名映射到您的应用字段名
    // "飞书字段名1": "您的字段名1",
    // "飞书字段名2": "您的字段名2"
  };
  
  // ✅ 定义缓存键名
  const CACHE_KEY = 'bitable_data_cache_needsManage';
  const CACHE_EXPIRY_KEY = 'bitable_cache_expiry_needsManage';
  const CHUNK_INFO_KEY = 'bitable_chunk_info_needsManage'; // 新增：分块信息键
  const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存时间
  
  // ✅ 检查缓存的函数（增强版，支持分块）
  function getCachedData() {
    if (!useCache) {
      return null;
    }
    
    try {
      const cacheExpiry = wx.getStorageSync(CACHE_EXPIRY_KEY);
      
      // 检查缓存是否存在且未过期
      if (!cacheExpiry || Date.now() > cacheExpiry) {
        console.log('缓存已过期或不存在');
        clearAllCache(); // 清除过期缓存
        return null;
      }
      
      // 1. 尝试普通缓存
      try {
        const cachedData = wx.getStorageSync(CACHE_KEY);
        if (cachedData) {
          console.log('✅ 使用普通缓存数据');
          return cachedData;
        }
      } catch (normalCacheError) {
        console.log('普通缓存读取失败，尝试分块缓存');
      }
      
      // 2. 尝试分块缓存
      const chunkInfo = wx.getStorageSync(CHUNK_INFO_KEY);
      if (chunkInfo && chunkInfo.chunkCount > 0) {
        console.log(`✅ 使用分块缓存，共${chunkInfo.chunkCount}个块`);
        return loadChunkedData(chunkInfo);
      }
      
    } catch (error) {
      console.warn('读取缓存失败:', error);
    }
    
    return null;
  }
  
  // ✅ 新增：加载分块数据
  function loadChunkedData(chunkInfo) {
    try {
      const chunks = [];
      
      // 加载所有分块
      for (let i = 0; i < chunkInfo.chunkCount; i++) {
        const chunkKey = `${CACHE_KEY}_chunk_${i}`;
        const chunkData = wx.getStorageSync(chunkKey);
        if (chunkData) {
          chunks.push(chunkData);
        } else {
          console.error(`分块${i}数据缺失`);
          return null;
        }
      }
      
      // 合并分块
      const fullData = chunks.join('');
      
      // 解析数据
      try {
        return JSON.parse(fullData);
      } catch (parseError) {
        console.error('解析分块数据失败:', parseError);
        return null;
      }
      
    } catch (error) {
      console.error('加载分块数据失败:', error);
      return null;
    }
  }
  
  // ✅ 保存数据到缓存的函数（增强版，支持分块）
  function saveToCache(data) {
    try {
      const expiryTime = Date.now() + CACHE_DURATION;
      
      // 1. 先尝试普通存储
      try {
        wx.setStorageSync(CACHE_KEY, data);
        wx.setStorageSync(CACHE_EXPIRY_KEY, expiryTime);
        
        // 清除可能存在的分块缓存
        clearChunkedCache();
        
        console.log('✅ 数据已普通缓存，有效期至:', new Date(expiryTime).toLocaleString());
        return true;
      } catch (storageError) {
        // 2. 如果普通存储失败（数据过大），尝试分块存储
        console.log('数据过大，尝试分块存储...');
        return saveChunkedData(data, expiryTime);
      }
    } catch (error) {
      console.warn('保存缓存失败:', error);
      return false;
    }
  }
  
  // ✅ 新增：分块存储数据
  function saveChunkedData(data, expiryTime) {
    try {
      // 将数据转换为JSON字符串
      const jsonString = JSON.stringify(data);
      console.log('数据字符串长度:', jsonString.length, '字符');
      
      // 计算需要分块的数量（每个分块约500KB，留有余量）
      const CHUNK_SIZE = 500 * 1024; // 500KB
      const chunkCount = Math.ceil(jsonString.length / CHUNK_SIZE);
      
      // 存储分块信息
      const chunkInfo = {
        chunkCount: chunkCount,
        expiryTime: expiryTime,
        dataLength: jsonString.length,
        storedAt: new Date().toISOString()
      };
      
      wx.setStorageSync(CHUNK_INFO_KEY, chunkInfo);
      
      // 分割并存储每个分块
      for (let i = 0; i < chunkCount; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, jsonString.length);
        const chunk = jsonString.substring(start, end);
        const chunkKey = `${CACHE_KEY}_chunk_${i}`;
        
        wx.setStorageSync(chunkKey, chunk);
      }
      
      wx.setStorageSync(CACHE_EXPIRY_KEY, expiryTime);
      
      console.log(`✅ 数据已分块缓存，共${chunkCount}个块，有效期至:`, new Date(expiryTime).toLocaleString());
      return true;
      
    } catch (error) {
      console.error('分块存储失败:', error);
      return false;
    }
  }
  
  // ✅ 新增：清除分块缓存
  function clearChunkedCache() {
    try {
      const chunkInfo = wx.getStorageSync(CHUNK_INFO_KEY);
      if (chunkInfo && chunkInfo.chunkCount) {
        for (let i = 0; i < chunkInfo.chunkCount; i++) {
          wx.removeStorageSync(`${CACHE_KEY}_chunk_${i}`);
        }
      }
      wx.removeStorageSync(CHUNK_INFO_KEY);
    } catch (error) {
      console.warn('清除分块缓存失败:', error);
    }
  }
  
  // ✅ 新增：清除所有缓存
  function clearAllCache() {
    try {
      // 清除普通缓存
      wx.removeStorageSync(CACHE_KEY);
      wx.removeStorageSync(CACHE_EXPIRY_KEY);
      
      // 清除分块缓存
      clearChunkedCache();
      
      console.log('✅ 已清除所有缓存');
    } catch (error) {
      console.warn('清除所有缓存失败:', error);
    }
  }
  
  // 解析记录字段的函数（增强版）
  function parseRecordFields(fields, fieldMapping) {
    // 防御性编程：处理各种边界情况
    if (!fields) {
      return {};
    }
    
    // 确保 fields 是对象
    if (typeof fields !== 'object') {
      console.warn('parseRecordFields: fields 必须是对象，实际收到:', typeof fields);
      return {};
    }
    
    const parsed = {};
    
    // 处理数组类型的 fields（如果API返回数组）
    if (Array.isArray(fields)) {
      console.warn('parseRecordFields: fields 是数组而不是对象，尝试转换');
      fields.forEach((item, index) => {
        if (item && typeof item === 'object') {
          Object.assign(parsed, parseRecordFields(item, fieldMapping));
        }
      });
      return parsed;
    }
    
    // 遍历字段
    Object.keys(fields).forEach(key => {
      try {
        const value = fields[key];
        
        // 跳过 undefined 和 null
        if (value === undefined || value === null) {
          return;
        }
        
        // 获取映射后的字段名
        let targetKey = key;
        if (fieldMapping && typeof fieldMapping === 'object') {
          if (fieldMapping[key]) {
            targetKey = fieldMapping[key];
          } else {
            // 尝试模糊匹配
            const matchedKey = Object.keys(fieldMapping).find(mappedKey => 
              mappedKey.toLowerCase() === key.toLowerCase() ||
              key.toLowerCase().includes(mappedKey.toLowerCase())
            );
            if (matchedKey) {
              targetKey = fieldMapping[matchedKey];
            }
          }
        }
        
        // 处理嵌套对象
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          // 递归处理嵌套对象
          parsed[targetKey] = parseRecordFields(value, fieldMapping);
        } 
        // 处理数组
        else if (Array.isArray(value)) {
          // 如果是对象数组，递归处理每个元素
          if (value.length > 0 && typeof value[0] === 'object') {
            parsed[targetKey] = value.map(item => parseRecordFields(item, fieldMapping));
          } else {
            parsed[targetKey] = value;
          }
        }
        // 处理基本类型
        else {
          parsed[targetKey] = value;
        }
      } catch (error) {
        console.error(`处理字段 ${key} 时出错:`, error);
      }
    });
    
    return parsed;
  }
  
  // ✅ 获取所有记录的 Promise
  function fetchAllRecords(pageToken = "") {
    return new Promise((resolve, reject) => {
      getAccessToken().then(accessToken => {
        let url = `https://open.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records`;
        let params = [];
        
        if (pageToken) {
          params.push(`page_token=${pageToken}`);
        }
        
        params.push("page_size=100");
        
        if (params.length > 0) {
          url += "?" + params.join("&");
        }
        
        console.log('请求 URL：', url);
        
        tt.request({
          url: url,
          method: "GET",
          header: {
            "Authorization": "Bearer " + accessToken,
            "Content-Type": "application/json"
          },
          success: function(res) {
            console.log('响应状态码：', res.statusCode);
            
            if (res.statusCode === 200) {
              const response = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
              if (response.code === 0) {
                const data = response.data;
                let records = data.items || [];
                console.log("当前页记录数：", records.length);
                
                const parsedRecords = records.map(record => {
                  return parseRecordFields(record.fields, fieldMapping);
                });
                
                if (data.has_more && data.page_token) {
                  fetchAllRecords(data.page_token)
                    .then(nextPageRecords => {
                      resolve(parsedRecords.concat(nextPageRecords));
                    })
                    .catch(reject);
                } else {
                  resolve(parsedRecords);
                }
              } else {
                console.error('API 错误：', response);
                reject(new Error(`API 错误: ${response.msg}`));
              }
            } else {
              console.error('HTTP 错误：', res);
              reject(new Error(`HTTP 错误: ${res.statusCode}`));
            }
          },
          fail: function(err) {
            console.error('请求失败：', err);
            reject(err);
          }
        });
      }).catch(error => {
        console.error('获取 Token 失败：', error);
        reject(new Error('获取访问令牌失败: ' + error.message));
      });
    });
  }
  
  // ✅ 返回带有缓存机制的结果
  return new Promise((resolve, reject) => {
    // 1. 首先检查缓存
    const cachedData = getCachedData();
    if (cachedData && useCache) {
      // 立即返回缓存数据
      resolve(cachedData);
      
      // 异步获取最新数据
      setTimeout(() => {
        fetchAllRecords()
          .then(latestData => {
            // 保存最新数据到缓存
            saveToCache(latestData);
            console.log('✅ 已获取最新数据并更新缓存');
            // 这里可以触发一个事件或回调通知UI更新
            if (app.globalData.onDataUpdated) {
              app.globalData.onDataUpdated(latestData);
            }
          })
          .catch(error => {
            console.warn('后台更新数据失败:', error);
            // 静默失败，不影响已显示的缓存数据
          });
      }, 100);
    } else {
      // 2. 无缓存，直接获取最新数据
      fetchAllRecords()
        .then(latestData => {
          // 保存到缓存
          saveToCache(latestData);
          resolve(latestData);
        })
        .catch(reject);
    }
  });
}

// 根据字段名获取字段ID（需要预加载字段信息）
function getFieldIdByName(fieldName) {
  const fieldMap = {
    "产品设计号": "fld001",
    "产品名称": "fld002", 
    "项目状态": "fld003",
    "负责人": "fld004"
  };
  
  return fieldMap[fieldName] || "";
}

// 根据字段Key获取字段名
function getFieldNameByKey(fieldKey) {
  const reverseFieldMap = {
    "fld001": "产品设计号",
    "fld002": "产品名称",
    "fld003": "项目状态", 
    "fld004": "负责人"
  };
  
  return reverseFieldMap[fieldKey] || fieldKey;
}

// ✅ 清除缓存的函数（增强版，支持分块）
function clearBitableCache() {
  try {
    // 清除普通缓存
    wx.removeStorageSync('bitable_data_cache');
    wx.removeStorageSync('bitable_cache_expiry');
    
    // 清除分块缓存
    const chunkInfo = wx.getStorageSync('bitable_chunk_info');
    if (chunkInfo && chunkInfo.chunkCount) {
      for (let i = 0; i < chunkInfo.chunkCount; i++) {
        wx.removeStorageSync(`bitable_data_cache_chunk_${i}`);
      }
    }
    wx.removeStorageSync('bitable_chunk_info');
    
    console.log('✅ 已清除所有数据缓存');
    return true;
  } catch (error) {
    console.warn('清除缓存失败:', error);
    return false;
  }
}

// ✅ 获取缓存状态的函数（增强版，支持分块）
function getCacheStatus() {
  try {
    const cacheExpiry = wx.getStorageSync('bitable_cache_expiry');
    
    if (!cacheExpiry) {
      return { hasCache: false, message: '无缓存' };
    }
    
    const isExpired = Date.now() > cacheExpiry;
    
    // 检查普通缓存
    try {
      const cachedData = wx.getStorageSync('bitable_data_cache');
      if (cachedData) {
        return {
          hasCache: true,
          cacheType: 'normal',
          isExpired: isExpired,
          expiryTime: cacheExpiry,
          expiryDate: new Date(cacheExpiry).toLocaleString(),
          dataCount: Array.isArray(cachedData) ? cachedData.length : 0
        };
      }
    } catch (normalCacheError) {
      console.log('普通缓存检查失败，可能过大');
    }
    
    // 检查分块缓存
    const chunkInfo = wx.getStorageSync('bitable_chunk_info');
    if (chunkInfo) {
      return {
        hasCache: true,
        cacheType: 'chunked',
        isExpired: isExpired,
        expiryTime: cacheExpiry,
        expiryDate: new Date(cacheExpiry).toLocaleString(),
        chunkCount: chunkInfo.chunkCount || 0,
        dataLength: chunkInfo.dataLength || 0,
        storedAt: chunkInfo.storedAt || '未知'
      };
    }
    
    return { hasCache: false, message: '缓存信息不完整' };
    
  } catch (error) {
    console.warn('获取缓存状态失败:', error);
    return { hasCache: false, message: '获取缓存状态失败: ' + error.message };
  }
}

// ✅ 新增：数据压缩函数（可选）
function compressDataForCache(data) {
  if (!data) return data;
  
  try {
    // 移除不需要的字段，减少数据量
    if (Array.isArray(data)) {
      return data.map(item => {
        // 只保留必要的字段
        const compressedItem = {};
        
        // 保留id和关键字段
        if (item.id) compressedItem.id = item.id;
        if (item.record_id) compressedItem.record_id = item.record_id;
        
        // 根据实际需要添加其他必要字段
        // 例如：compressedItem.name = item.name;
        
        return compressedItem;
      });
    }
    
    return data;
  } catch (error) {
    console.warn('数据压缩失败:', error);
    return data; // 压缩失败返回原数据
  }
}

function getAccessToken() {
  const app = getApp();
  const now = Date.now();
  
  // 检查 token 是否存在且未过期
  if (app.globalData.accessToken && app.globalData.tokenExpireTime > now + 300000) {
    console.log('使用缓存的 token');
    return Promise.resolve(app.globalData.accessToken);
  }

  console.log('不使用缓存的 token');
  
  // 否则重新获取
  return new Promise((resolve, reject) => {
    app.getAccessToken((token) => {
      if (token) {
        resolve(token);
      } else {
        reject(new Error('获取 accessToken 失败'));
      }
    });
  });
}

// 只导出函数，不要包含页面逻辑
module.exports = {
  fetchBitableData: fetchBitableData,
  getFieldIdByName: getFieldIdByName,
  getFieldNameByKey: getFieldNameByKey,
  clearBitableCache: clearBitableCache,  // ✅ 新增：清除缓存
  getCacheStatus: getCacheStatus,         // ✅ 新增：获取缓存状态
  compressDataForCache: compressDataForCache // ✅ 新增：数据压缩
};